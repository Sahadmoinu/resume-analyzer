<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

class ResumeAnalysisController extends Controller
{
    public function health(): JsonResponse
    {
        $baseUrl = rtrim((string) config('services.ai.url', 'http://127.0.0.1:8001'), '/');
        $aiHealth = ['status' => 'offline'];

        try {
            $resp = Http::timeout(4)->get("{$baseUrl}/health");
            if ($resp->successful()) {
                $aiHealth = $resp->json();
            } else {
                $aiHealth = ['status' => 'error', 'http_status' => $resp->status()];
            }
        } catch (\Throwable $e) {
            $aiHealth = ['status' => 'offline', 'error' => $e->getMessage()];
        }

        return response()->json([
            'status' => 'ok',
            'backend' => 'laravel',
            'mode' => 'stateless',
            'ai_service' => $aiHealth,
        ]);
    }

    public function analyze(Request $request): JsonResponse
    {
        @set_time_limit(120);

        $validated = $request->validate([
            'resume' => ['required', 'file', 'mimes:pdf,docx,txt,png,jpg,jpeg,webp', 'max:10240'],
            'job_title' => ['nullable', 'string', 'max:180'],
            'job_description' => ['required', 'string', 'min:20', 'max:25000'],
            'use_ai' => ['nullable'],
        ]);

        $file = $request->file('resume');
        $useAi = $request->boolean('use_ai', true);
        $originalName = $file->getClientOriginalName();

        $baseUrl = rtrim((string) config('services.ai.url', 'http://127.0.0.1:8001'), '/');
        $apiKey = (string) config('services.ai.api_key', '');
        $timeout = (int) config('services.ai.timeout', 90);

        $headers = [];
        if ($apiKey !== '') {
            $headers['X-API-Key'] = $apiKey;
        }

        try {
            $stream = fopen($file->getRealPath(), 'r');
            $response = Http::withHeaders($headers)
                ->timeout($timeout)
                ->attach('resume', $stream, $originalName)
                ->post("{$baseUrl}/analyze", [
                    'job_description' => $validated['job_description'],
                    'use_ai' => $useAi ? 'true' : 'false',
                ]);
        } catch (ConnectionException $e) {
            return response()->json([
                'message' => 'The AI analysis service (FastAPI) is unreachable. Make sure it is running on port 8001.',
                'detail' => $e->getMessage(),
            ], 503);
        }

        if (! $response->successful()) {
            $detail = $response->json('detail') ?? 'Failed to analyze resume.';

            return response()->json([
                'message' => $detail,
            ], $response->status() >= 400 && $response->status() < 600 ? $response->status() : 500);
        }

        return response()->json([
            'job_title' => $validated['job_title'] ?? null,
            'resume_filename' => $originalName,
            'analysis' => $response->json(),
        ]);
    }
}
