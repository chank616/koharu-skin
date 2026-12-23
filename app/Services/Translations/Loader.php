<?php

namespace App\Services\Translations;

use Spatie\TranslationLoader\TranslationLoaderManager;

class Loader extends TranslationLoaderManager
{
    protected function loadPaths(array $paths, $locale, $group)
    {
        $translations = [];
        foreach ($paths as $path) {
            $lines = parent::loadPaths([$path], $locale, $group);
            $yaml = "{$path}/{$locale}/{$group}.yml";
            if (!$lines && $this->files->exists($yaml)) {
                $lines = resolve(Yaml::class)->parse($yaml);
            }
            $translations = array_replace_recursive($translations, $lines);
        }

        return $translations;
    }
}
