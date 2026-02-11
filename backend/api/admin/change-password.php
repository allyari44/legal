<?php
// Enable error reporting for debugging (remove in production)
error_reporting(E_ALL);
ini_set('display_errors', 0);
ini_set('log_errors', 1);

// Set CORS headers first, before any output or errors
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

try {
    require_once '../../config/database.php';
    require_once '../../utils/jwt.php';
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Server configuration error: " . $e->getMessage()]);
    error_log("Configuration error: " . $e->getMessage());
    exit();
}

$database = new Database();
$db = $database->getConnection();

// Check if database connection failed
if (!$db) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Database connection failed"]);
    exit();
}

// Only allow POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(["success" => false, "message" => "Method not allowed"]);
    exit();
}

// Get authenticated user
$user = getAuthUser();
if (!$user || $user['role'] !== 'ADMIN') {
    http_response_code(403);
    echo json_encode(["success" => false, "message" => "Admin access required"]);
    exit();
}

// Get request data
$rawInput = file_get_contents("php://input");
$data = json_decode($rawInput, true);

// Validate input
if (json_last_error() !== JSON_ERROR_NONE) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Invalid JSON data"]);
    exit();
}

if (!isset($data['current_password']) || !isset($data['new_password'])) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Current password and new password are required"]);
    exit();
}

$current_password = trim($data['current_password']);
$new_password = trim($data['new_password']);

// Validate password length
if (strlen($new_password) < 6) {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "New password must be at least 6 characters"]);
    exit();
}

try {
    // Get current user's password hash from database
    $query = "SELECT password_hash FROM users WHERE user_id = :user_id";
    $stmt = $db->prepare($query);
    $stmt->bindParam(':user_id', $user['user_id'], PDO::PARAM_INT);
    $stmt->execute();
    
    $userRecord = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$userRecord) {
        http_response_code(404);
        echo json_encode(["success" => false, "message" => "User not found"]);
        exit();
    }

    // Verify current password
    if (!password_verify($current_password, $userRecord['password_hash'])) {
        http_response_code(401);
        echo json_encode(["success" => false, "message" => "Current password is incorrect"]);
        exit();
    }

    // Hash new password
    $newPasswordHash = password_hash($new_password, PASSWORD_DEFAULT);

    // Update password in database
    $updateQuery = "UPDATE users SET password_hash = :password_hash WHERE user_id = :user_id";
    $updateStmt = $db->prepare($updateQuery);
    $updateStmt->bindParam(':password_hash', $newPasswordHash);
    $updateStmt->bindParam(':user_id', $user['user_id'], PDO::PARAM_INT);
    $updateStmt->execute();

    http_response_code(200);
    echo json_encode([
        "success" => true,
        "message" => "Password changed successfully"
    ]);

} catch (PDOException $e) {
    error_log("PDO Error in change-password: " . $e->getMessage());
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Database error: " . $e->getMessage()]);
} catch (Exception $e) {
    error_log("General Error in change-password: " . $e->getMessage());
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Error changing password: " . $e->getMessage()]);
}