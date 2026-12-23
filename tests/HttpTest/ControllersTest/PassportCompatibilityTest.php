<?php

namespace Tests;

use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Laravel\Passport\Bridge\ClientRepository;

class PassportCompatibilityTest extends TestCase
{
    public function testLegacyClientSecret(): void
    {
        $secret = Str::random(40);
        $id = DB::table('oauth_clients')->insertGetId([
            'name' => 'Legacy',
            'secret' => $secret,
            'redirect' => 'https://client.test/callback',
            'personal_access_client' => false,
            'password_client' => false,
            'revoked' => false,
        ]);

        $this->artisan('passport:hash --force')->assertSuccessful();
        $clients = app(ClientRepository::class);
        $this->assertTrue($clients->validateClient((string) $id, $secret, 'authorization_code'));
        $this->assertFalse($clients->validateClient((string) $id, 'invalid', 'authorization_code'));
    }

    public function testAuthorization(): void
    {
        $this->actingAs(User::factory()->create(['verified' => true]));
        $uri = 'https://client.test/callback';
        $client = $this->postJson('/oauth/clients', [
            'name' => 'Application',
            'redirect' => $uri,
        ])->assertSuccessful()->json();

        $this->assertNotEmpty($client['plain_secret']);
        $this->getJson('/oauth/clients')->assertOk()->assertDontSee($client['plain_secret']);
        $page = $this->get('/oauth/authorize?'.http_build_query([
            'client_id' => $client['id'],
            'redirect_uri' => $uri,
            'response_type' => 'code',
            'scope' => 'User.Read',
            'state' => 'example',
        ]))->assertOk();
        $token = session('authToken');
        $this->assertNotEmpty($token);
        $page->assertSee('name="auth_token" value="'.$token.'"', false);
        $this->post('/oauth/authorize', ['auth_token' => $token])
            ->assertRedirectContains($uri.'?code=');
    }
}
