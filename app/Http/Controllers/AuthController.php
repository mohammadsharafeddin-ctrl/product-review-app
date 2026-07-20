<?php

namespace App\Http\Controllers;

use App\Http\Requests\LoginRequest;
use App\Http\Requests\RegisterRequest;
use App\Http\Requests\LogoutRequest;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpFoundation\Response;

class AuthController extends Controller
{
    public function session(Request $request): JsonResponse
    {
        return response()->json([
            'user' => $request->user()
            ? $this->userPayload($request->user()) : null,
        ]);
    }

            //this parameter already has validated the payload
    public function register(RegisterRequest $request): JsonResponse
    {
        //creates the account
        $user = User::create($request->validated());

        //logs in the newly created account
        Auth::login($user);
        //regenerate session to prevent fixation
        $request->session()->regenerate();
        
        return response()->json([
            'user'=> $this->userPayload($user),
        ], Response::HTTP_CREATED);
        //HTTP 201 indicates successful resource creation
    }

    //validated payload
    public function login(LoginRequest $request): JsonResponse
    {
        //searches username and compared supplied password
        //with stored hash
        if(! Auth::attempt($request->validated())){
            throw ValidationException::withMessages([
                'username' => [
                    'The provided username or password is incorrect.',
                ],
            ]);
        }
        $request->session()->regenerate();
        return response()->json([
            'user' => $this->userPayload($request->user()),
        ]);
    }

    public function logout(LogoutRequest $request): JsonResponse
    {
        //removes authentication from guard
        Auth::logout();

        //invalidate destroys the old session data
        $request->session()->invalidate();
        //logging out destroys the old session, 
        // Laravel generates a new CSRF token 
        // for the new unauthenticated session
        //so the old token cant be reused
        $request->session()->regenerateToken();

        return response()->noContent();

    }
    private function userPayload(User $user): array{
        return[
            'id' => $user->id,
            'username' => $user->username,
        ];
    }
}
