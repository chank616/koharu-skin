<?php

namespace Tests;

use Blessing\Renderer\CapeRenderer;
use PHPUnit\Framework\TestCase;

class CapeRendererTest extends TestCase
{
    public function testFractionalPixelsAreTruncatedWithoutDeprecations(): void
    {
        $source = imagecreatetruecolor(64, 32);
        imagefilledrectangle($source, 1, 1, 10, 16, 0x123456);

        set_error_handler(static function ($level, $message) {
            throw new \ErrorException($message, 0, $level);
        }, E_DEPRECATED);
        try {
            $cape = (new CapeRenderer())->render($source, 150);
        } finally {
            restore_error_handler();
        }

        $this->assertSame(93, imagesx($cape));
        $this->assertSame(150, imagesy($cape));
        $this->assertSame(0x123456, imagecolorat($cape, 92, 149));
    }
}
