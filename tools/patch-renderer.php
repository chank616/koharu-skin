<?php

// Compatibility fixes for the locked GD and search libraries until they support PHP 8.5.
$vendor = dirname(__DIR__).'/vendor/';
$renderer = 'blessing/texture-renderer/src/Blessing/Renderer/';
$image = 'intervention/image/src/Intervention/Image/';
$changes = [
    'blessing/texture-renderer/src/Blessing/Minecraft.php' => [
        'imagedestroy($front);' => 'unset($front);',
        'imagedestroy($back);' => 'unset($back);',
        'imagedestroy($cape);' => 'unset($cape);',
    ],
    $renderer.'Polygon.php' => [
        'private $isProjected = false;' => 'private $isProjected = false;'."\n".'    public $_face, $_faceDepth;',
        '        $nb_points = 0;' => '',
        '            $nb_points++;' => '',
        'imagefilledpolygon($image, $points_2d, $nb_points, $colour)' => 'imagefilledpolygon($image, $points_2d, $colour)',
    ],
    $renderer.'SkinRenderer.php' => [
        'imagedestroy($this->playerSkin);' => 'unset($this->playerSkin);',
        '$realWidth, $realHeight, $srcWidth, $srcHeight);' => '(int) $realWidth, (int) $realHeight, (int) $srcWidth, (int) $srcHeight);',
    ],
    $renderer.'ImageUtil.php' => [
        'imagecreatetruecolor($width, $height)' => 'imagecreatetruecolor((int) $width, (int) $height)',
        'imagedestroy($img);' => 'unset($img);',
    ],
    $renderer.'CapeRenderer.php' => [
        // Keep GD's truncation for fractional pixel coordinates and sizes.
        '$outWidth = $outHeight / 16 * 10;' => '$outWidth = (int) ($outHeight / 16 * 10);',
        '1 * $hdRatio, 1 * $hdRatio,' => '(int) $hdRatio, (int) $hdRatio,',
        '$srcWidth * 10 / 64, $srcHeight * 16 / 32' => '(int) ($srcWidth * 10 / 64), (int) ($srcHeight * 16 / 32)',
        'imagedestroy($resource);' => 'unset($resource);',
    ],
    $image.'Size.php' => [
        ', Point $pivot = null' => ', ?Point $pivot = null',
        'resize($width, $height, Closure' => 'resize($width, $height, ?Closure',
        'resizeWidth($width, Closure' => 'resizeWidth($width, ?Closure',
        'resizeHeight($height, Closure' => 'resizeHeight($height, ?Closure',
        'getConstraint(Closure' => 'getConstraint(?Closure',
    ],
    $image.'Gd/Driver.php' => [
        '__construct(Decoder $decoder = null, Encoder $encoder = null)' => '__construct(?Decoder $decoder = null, ?Encoder $encoder = null)',
    ],
    $image.'Image.php' => [
        '__construct(AbstractDriver $driver = null,' => '__construct(?AbstractDriver $driver = null,',
    ],
    $image.'Gd/Decoder.php' => [
        'imagedestroy($resource);' => 'unset($resource);',
    ],
    'lorisleiva/laravel-search-string/src/Options/Rule.php' => [
        'preg_match($pattern, null);' => "preg_match(\$pattern, '');",
    ],
    'lorisleiva/laravel-search-string/src/Visitors/BuildColumnsVisitor.php' => [
        // Laravel supplies its own named boolean for array conditions. Preserve the
        // search library's inner OR (AND for negation) separately from the group.
        'return $this->builder->where($wheres->toArray(), null, null, $this->boolean);' => <<<'PHP'
return $this->builder->where(function ($query) use ($wheres) {
            foreach ($wheres as $where) {
                $query->where(...$where);
            }
        }, null, null, $this->boolean);
PHP,
        '$start, $this->boolean],' => '$start],',
        '$end, $this->boolean],' => '$end],',
    ],
    'hoa/compiler/Llk/Rule/Rule.php' => [
        'strpos($nodeId,' => 'strpos((string) $nodeId,',
    ],
    'hoa/compiler/Llk/Parser.php' => [
        'array_key_exists($rule, $this->_rules)' => "array_key_exists(\$rule ?? '', \$this->_rules)",
    ],
    'hoa/compiler/Llk/TreeNode.php' => [
        'array $value    = null' => '?array $value    = null',
        'self  $parent   = null' => '?self  $parent   = null',
    ],
    'hoa/compiler/Llk/Rule/Invocation.php' => [
        'array $todo = null' => '?array $todo = null',
    ],
    'hoa/iterator/Buffer.php' => [
        'function getInnerIterator()' => 'function getInnerIterator(): ?\Iterator',
        'function current()' => 'function current(): mixed',
        'function key()' => 'function key(): mixed',
        'function next()' => 'function next(): void',
        'function rewind()' => 'function rewind(): void',
        'function valid()' => 'function valid(): bool',
    ],
];

foreach ($changes as $file => $replacements) {
    $path = $vendor.$file;
    $source = file_get_contents($path);
    $updated = $source;
    foreach ($replacements as $old => $new) {
        if ($new !== '' && str_contains($updated, $new)) {
            continue;
        }
        if ($new !== '' && substr_count($updated, $old) !== 1) {
            throw new RuntimeException("Review PHP 8.5 patch for $file");
        }
        $updated = str_replace($old, $new, $updated);
    }
    if ($source !== $updated && file_put_contents($path, $updated) === false) {
        throw new RuntimeException("Cannot patch $file");
    }
}
