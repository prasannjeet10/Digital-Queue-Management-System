<?php
// user_api.php
session_start();
require_once 'db.php';

header('Content-Type: application/json');

// User Authentication Check
if (!isset($_SESSION['user_id']) || $_SESSION['user_role'] !== 'user') {
    echo json_encode(['status' => 'error', 'message' => 'Unauthorized access']);
    exit;
}

$user_id = $_SESSION['user_id'];
$action = $_GET['action'] ?? $_POST['action'] ?? '';

try {
    switch ($action) {
        case 'get_services':
            $stmt = $pdo->query("SELECT * FROM services ORDER BY name ASC");
            echo json_encode(['status' => 'success', 'data' => $stmt->fetchAll()]);
            break;

        case 'generate_token':
            $service_id = $_POST['service_id'] ?? null;

            if (!$service_id) {
                echo json_encode(['status' => 'error', 'message' => 'Service selection required']);
                exit;
            }

            // Check for active token
            $stmt = $pdo->prepare("SELECT token_id FROM tokens WHERE user_id = ? AND status IN ('Pending', 'Serving')");
            $stmt->execute([$user_id]);
            if ($stmt->fetch()) {
                echo json_encode(['status' => 'error', 'message' => 'You already have an active token.']);
                exit;
            }

            $stmt = $pdo->prepare("INSERT INTO tokens (user_id, service_id, status) VALUES (?, ?, 'Pending')");
            if ($stmt->execute([$user_id, $service_id])) {
                echo json_encode([
                    'status' => 'success', 
                    'message' => 'Token generated', 
                    'token_id' => $pdo->lastInsertId()
                ]);
            } else {
                echo json_encode(['status' => 'error', 'message' => 'Token generation failed']);
            }
            break;

        case 'cancel_token':
            $token_id = intval($_POST['token_id'] ?? 0);
            $stmt = $pdo->prepare("UPDATE tokens SET status = 'Cancelled' WHERE token_id = ? AND user_id = ? AND status = 'Pending'");
            if ($stmt->execute([$token_id, $user_id])) {
                echo json_encode(['status' => 'success', 'message' => 'Token cancelled']);
            } else {
                echo json_encode(['status' => 'error', 'message' => 'Cancellation failed or token not found']);
            }
            break;

        case 'get_status':
            $stmt = $pdo->prepare("SELECT t.*, s.name as service_name, s.avg_wait_time 
                                   FROM tokens t 
                                   LEFT JOIN services s ON t.service_id = s.id 
                                   WHERE t.user_id = ? AND t.status IN ('Pending', 'Serving') 
                                   ORDER BY t.token_id DESC LIMIT 1");
            $stmt->execute([$user_id]);
            $my_token = $stmt->fetch();
            
            // Fix: ensure null if not found instead of false, making JSON parsing cleaner
            if (!$my_token) {
                $my_token = null;
            }

            $tokens_ahead = 0;
            $est_wait = 0;
            $serving_token = null;

            if ($my_token && $my_token['status'] === 'Pending') {
                $stmt2 = $pdo->prepare("SELECT COUNT(*) FROM tokens WHERE status = 'Pending' AND token_id < ?");
                $stmt2->execute([$my_token['token_id']]);
                $tokens_ahead = $stmt2->fetchColumn();
                $est_wait = ($tokens_ahead + 1) * ($my_token['avg_wait_time'] ?: 10);
            }

            $stmt3 = $pdo->query("SELECT token_id FROM tokens WHERE status = 'Serving' ORDER BY token_id ASC LIMIT 1");
            $res = $stmt3->fetch();
            if ($res) {
                $serving_token = $res['token_id'];
            }

            echo json_encode([
                'status' => 'success',
                'my_token' => $my_token,
                'tokens_ahead' => $tokens_ahead,
                'est_wait' => $est_wait,
                'serving_token' => $serving_token
            ]);
            break;

        case 'get_history':
            $stmt = $pdo->prepare("SELECT t.token_id, t.status, t.created_at, s.name as service_name 
                                   FROM tokens t 
                                   LEFT JOIN services s ON t.service_id = s.id 
                                   WHERE t.user_id = ? 
                                   ORDER BY t.token_id DESC LIMIT 10");
            $stmt->execute([$user_id]);
            echo json_encode(['status' => 'success', 'data' => $stmt->fetchAll()]);
            break;

        default:
            echo json_encode(['status' => 'error', 'message' => 'Invalid action']);
            break;
    }
} catch (Exception $e) {
    echo json_encode(['status' => 'error', 'message' => 'Server error: ' . $e->getMessage()]);
}