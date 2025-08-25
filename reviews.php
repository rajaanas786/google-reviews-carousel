<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json");

// Get api key from  parameters
$apiKey = $_GET['apikey'] ?? '';
$placeId = $_GET['place_id'] ?? '';

// chek if keys r not missing
if (!$apiKey) {
    echo json_encode(["error" => "Missing API key"]);
    exit;
}

if (!$placeId) {
    echo json_encode(["error" => "Missing place_id"]);
    exit;
}

// Construct the API URL
$url = "https://maps.googleapis.com/maps/api/place/details/json?place_id="
    . urlencode($placeId)
    . "&fields=name,rating,user_ratings_total,reviews"
    . "&key=" . urlencode($apiKey);

// Make the request to Google Places API
$response = file_get_contents($url);

if (!$response) {
    http_response_code(502);
    echo json_encode(["error" => "Failed to fetch from Google Places API"]);
    exit;
}

$data = json_decode($response, true);

// Check if the API returned an error
if ($data['status'] !== 'OK') {
    echo json_encode(["error" => $data['error_message'] ?? "Google API error: " . $data['status']]);
    exit;
}

$result = $data['result'] ?? [];

// Extract reviews
$reviews = [];
if (!empty($result['reviews'])) {
    foreach ($result['reviews'] as $r) {
        $reviews[] = [
            'author_name' => $r['author_name'] ?? '',
            'rating' => $r['rating'] ?? 0,
            'text' => $r['text'] ?? '',
            'relative_time_description' => $r['relative_time_description'] ?? ''
        ];
    }
}

// Return the response
echo json_encode([
    "place_name" => $result['name'] ?? null,
    "rating" => $result['rating'] ?? null,
    "user_ratings_total" => $result['user_ratings_total'] ?? null,
    "reviews" => $reviews
]);