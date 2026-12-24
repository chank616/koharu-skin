<?php

namespace Tests;

use App\Events\RenderingFooter;
use App\Events\RenderingHeader;
use Illuminate\Support\Facades\Event;

class HomeControllerTest extends TestCase
{
    public function testIndex()
    {
        $this->get('/')
            ->assertSee(option_localized('site_name'))
            ->assertSee(option_localized('site_description'))
            ->assertViewHas('home_pic_url', option('home_pic_url'));
    }

    public function testRenderingHeaderEvent()
    {
        Event::listen(RenderingHeader::class, function (RenderingHeader $event) {
            $event->addContent('testing custom header');
        });
        $this->get('/')->assertSee('testing custom header');
    }

    public function testRenderingFooterEvent()
    {
        Event::listen(RenderingFooter::class, function (RenderingFooter $event) {
            $event->addContent('testing custom footer');
        });
        $this->get('/')->assertSee('testing custom footer');
    }

    public function testCopyrightChoices()
    {
        foreach (\App\Services\Copyright::OPTIONS as $id => $label) {
            option(['copyright_prefer_'.config('app.locale') => (string) $id]);
            $html = view('shared.copyright')->render();
            $this->assertStringContainsString($label, strip_tags($html));
            $this->assertSame(1, substr_count($html, 'href="https://github.com/chank616/koharu-skin"'));
            $this->assertSame(1, substr_count($html, 'href="https://github.com/bs-community/blessing-skin-server"'));
        }
    }

    public function testApiRoot()
    {
        $this->get('/api')->assertJson([
            'blessing_skin' => config('app.version'),
            'spec' => 0,
            'copyright' => 'Powered with ❤ by Koharu Skin, based on Blessing Skin Server.',
            'site_name' => option('site_name'),
        ]);
    }
}
