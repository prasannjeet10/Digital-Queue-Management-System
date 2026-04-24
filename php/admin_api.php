<?php
// admin_api.php
session_start();
require_once 'db.php';

header('Content-Type: application/json');

// Admin Authentication Check
if (!isset($_SESSION['user_id']) || $_SESSION['user_role'] !== 'admin') {
    echo json_encode(['status' => 'error', 'message' => 'Unauthorized access. Admin privileges required.']);
    exit;
}

$action = $_GET['action'] ?? $_POST['action'] ?? '';

try {
    switch ($action) {
        case 'get_stats':
            $stmt = $pdo->query("SELECT COUNT(*) FROM tokens WHERE DATE(created_at) = CURDATE()");
            $total_today = $stmt->fetchColumn();

            $stmt = $pdo->query("SELECT COUNT(*) FROM tokens WHERE status IN ('Pending', 'Serving')");
            $active_queue = $stmt->fetchColumn();

            $stmt = $pdo->query("SELECT AVG(TIMESTAMPDIFF(MINUTE, created_at, updated_at)) 
                                 FROM tokens 
                                 WHERE status = 'Completed' AND DATE(created_at) = CURDATE()");
            $avg_wait = round((float)$stmt->fetchColumn() ?: 0, 1);

            echo json_encode([
                'status' => 'success',
                'stats' => [
                    'total_today' => $total_today,
                    'active_queue' => $active_queue,
                    'avg_wait' => $avg_wait
                ]
            ]);
            break;

        case 'get_all_tokens':
            $stmt = $pdo->prepare("SELECT t.*, u.name as user_name, s.name as service_name 
                                   FROM tokens t 
                                   JOIN users u ON t.user_id = u.id 
                                   LEFT JOIN services s ON t.service_id = s.id 
                                   WHERE t.status NOT IN ('Completed', 'Cancelled', 'Skipped')
                                   ORDER BY t.token_id ASC");
            $stmt->execute();
            $tokens = $stmt->fetchAll();

            echo json_encode(['status' => 'success', 'tokens' => $tokens]);
            break;

        case 'update_status':
            $token_id = intval($_POST['token_id'] ?? 0);
            $new_status = $_POST['status'] ?? '';

            if (in_array($new_status, ['Pending', 'Serving', 'Completed', 'Skipped'])) {
                $stmt = $pdo->prepare("UPDATE tokens SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE token_id = ?");
                if ($stmt->execute([$new_status, $token_id])) {
                    echo json_encode(['status' => 'success', 'message' => 'Token updated successfully']);
                } else {
                    echo json_encode(['status' => 'error', 'message' => 'Update failed in database']);
                }
            } else {
                echo json_encode(['status' => 'error', 'message' => 'Invalid status provided']);
            }
            break;

        case 'get_services':
            $stmt = $pdo->query("SELECT * FROM services ORDER BY id DESC");
            $services = $stmt->fetchAll();
            echo json_encode(['status' => 'success', 'data' => $services]);
            break;

        case 'add_service':
            $name = trim($_POST['name'] ?? '');
            $desc = trim($_POST['description'] ?? '');
            $wait = intval($_POST['avg_wait_time'] ?? 10);

            if (empty($name)) {
                echo json_encode(['status' => 'error', 'message' => 'Service name is required']);
                exit;
            }

            $stmt = $pdo->prepare("INSERT INTO services (name, description, avg_wait_time) VALUES (?, ?, ?)");
            if ($stmt->execute([$name, $desc, $wait])) {
                echo json_encode(['status' => 'success', 'message' => 'Service added successfully']);
            } else {
                echo json_encode(['status' => 'error', 'message' => 'Failed to add service']);
            }
            break;

        case 'delete_service':
            $id = intval($_POST['id'] ?? 0);
            $stmt = $pdo->prepare("DELETE FROM services WHERE id = ?");
            if ($stmt->execute([$id])) {
                echo json_encode(['status' => 'success', 'message' => 'Service deleted']);
            } else {
                echo json_encode(['status' => 'error', 'message' => 'Failed to delete service']);
            }
            break;

        default:
            echo json_encode(['status' => 'error', 'message' => 'Invalid action']);
            break;
    }
} catch (Exception $e) {
    echo json_encode(['status' => 'error', 'message' => 'Server error: ' . $e->getMessage()]);
}