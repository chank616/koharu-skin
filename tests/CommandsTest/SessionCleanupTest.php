<?php

namespace Tests;

use Illuminate\Contracts\Console\Kernel;

class SessionCleanupTest extends TestCase
{
    public function testFileCleanupRespectsTheConfiguredLifetime(): void
    {
        $dir = sys_get_temp_dir().'/koharu-session-'.bin2hex(random_bytes(8));
        mkdir($dir);
        try {
            config(['session.driver' => 'file', 'session.files' => $dir, 'session.lifetime' => 10]);
            touch($dir.'/expired', time() - 660);
            touch($dir.'/active', time() - 540);

            $event = $this->cleanupEvent();
            $this->assertSame('*/5 * * * *', $event->expression);
            $event->run($this->app);

            $this->assertFileDoesNotExist($dir.'/expired');
            $this->assertFileExists($dir.'/active');
        } finally {
            $this->app['files']->deleteDirectory($dir);
        }
    }

    public function testRedisDoesNotScheduleFileCleanup(): void
    {
        config(['session.driver' => 'redis']);
        $this->assertNull($this->cleanupEvent());
    }

    private function cleanupEvent()
    {
        $schedule = $this->app->make(Kernel::class)->resolveConsoleSchedule();

        return collect($schedule->events())->firstWhere('description', 'session:prune-files');
    }
}
