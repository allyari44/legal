<?php
// Enable error reporting for debugging (remove in production)
error_reporting(E_ALL);
ini_set('display_errors', 0);
ini_set('log_errors', 1);

// Set CORS headers first, before any output or errors
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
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

// Get authenticated user
$user = getAuthUser();
if (!$user || $user['role'] !== 'ADMIN') {
    http_response_code(403);
    echo json_encode(["success" => false, "message" => "Admin access required"]);
    exit();
}

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        handleGetProfile($db, $user);
        break;
    case 'POST':
        handleUpdateProfile($db, $user);
        break;
    default:
        http_response_code(405);
        echo json_encode(["success" => false, "message" => "Method not allowed"]);
}

function handleGetProfile($db, $user) {
    try {
        $query = "SELECT user_id, username, email, fullname, role, created_at FROM users WHERE user_id = :user_id";
        $stmt = $db->prepare($query);
        $stmt->bindParam(':user_id', $user['user_id'], PDO::PARAM_INT);
        $stmt->execute();
        
        $userData = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if (!$userData) {
            http_response_code(404);
            echo json_encode(["success" => false, "message" => "User not found"]);
            exit();
        }

        http_response_code(200);
        echo json_encode([
            "success" => true,
            "data" => $userData
        ]);
    } catch (PDOException $e) {
        error_log("PDO Error in get profile: " . $e->getMessage());
        http_response_code(500);
        echo json_encode([
            "success" => false, 
            "message" => "Database error: " . $e->getMessage()
        ]);
    } catch (Exception $e) {
        error_log("Error in get profile: " . $e->getMessage());
        http_response_code(500);
        echo json_encode([
            "success" => false, 
            "message" => "Error retrieving profile: " . $e->getMessage()
        ]);
    }
}

function handleUpdateProfile($db, $user) {
    try {
        $rawInput = file_get_contents("php://input");
        $data = json_decode($rawInput, true);

        if (json_last_error() !== JSON_ERROR_NONE) {
            http_response_code(400);
            echo json_encode(["success" => false, "message" => "Invalid JSON data"]);
            exit();
        }

        $email = isset($data['email']) ? trim($data['email']) : null;
        $fullname = isset($data['fullname']) ? trim($data['fullname']) : null;

        // Validate email if provided
        if (!empty($email) && !filter_var($email, FILTER_VALIDATE_EMAIL)) {
            http_response_code(400);
            echo json_encode(["success" => false, "message" => "Invalid email format"]);
            exit();
        }

        // Check if email is already in use by another user
        if (!empty($email)) {
            $checkQuery = "SELECT user_id FROM users WHERE email = :email AND user_id != :user_id";
            $checkStmt = $db->prepare($checkQuery);
            $checkStmt->bindParam(':email', $email, PDO::PARAM_STR);
            $checkStmt->bindParam(':user_id', $user['user_id'], PDO::PARAM_INT);
            $checkStmt->execute();
            
            if ($checkStmt->rowCount() > 0) {
                http_response_code(400);
                echo json_encode(["success" => false, "message" => "Email already in use"]);
                exit();
            }
        }

        // Update user profile
        $updates = [];
        $params = [':user_id' => $user['user_id']];

        if (!empty($email)) {
            $updates[] = "email = :email";
            $params[':email'] = $email;
        }

        if (!empty($fullname)) {
            $updates[] = "fullname = :fullname";
            $params[':fullname'] = $fullname;
        }

        // Only update if there are changes to make
        if (!empty($updates)) {
            $updates[] = "updated_at = NOW()";
            $updateQuery = "UPDATE users SET " . implode(", ", $updates) . " WHERE user_id = :user_id";
            
            $updateStmt = $db->prepare($updateQuery);
            
            foreach ($params as $key => $value) {
                $updateStmt->bindValue($key, $value, is_int($value) ? PDO::PARAM_INT : PDO::PARAM_STR);
            }
            
            $updateStmt->execute();
        }

        http_response_code(200);
        echo json_encode([
            "success" => true,
            "message" => "Profile updated successfully"
        ]);
    } catch (PDOException $e) {
        error_log("PDO Error in update profile: " . $e->getMessage());
        http_response_code(500);
        echo json_encode([
            "success" => false, 
            "message" => "Database error: " . $e->getMessage()
        ]);
    } catch (Exception $e) {
        error_log("Error in update profile: " . $e->getMessage());
        http_response_code(500);
        echo json_encode([
            "success" => false, 
            "message" => "Error updating profile: " . $e->getMessage()
        ]);
    }
}