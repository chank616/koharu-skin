<?php

namespace App\Console;

use Illuminate\Console\Scheduling\Schedule;
use Illuminate\Foundation\Console\Kernel as ConsoleKernel;

class Kernel extends ConsoleKernel
{
    protected $commands = [
        \Laravel\Passport\Console\KeysCommand::class,
        Commands\BsInstallCommand::class,
        Commands\OptionsCacheCommand::class,
        Commands\PluginDisableCommand::class,
        Commands\PluginEnableCommand::class,
        Commands\SaltRandomCommand::class,
        Commands\UpdateCommand::class,
    ];

    protected function schedule(Schedule $schedule): void
    {
        if (config('session.driver') === 'file') {
            $schedule->call(static function () {
                app('session')->driver('file')->getHandler()->gc(config('session.lifetime') * 60);
            })->name('session:prune-files')->everyFiveMinutes()->withoutOverlapping();
        }
    }
}
