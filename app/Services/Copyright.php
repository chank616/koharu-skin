<?php

namespace App\Services;

final class Copyright
{
    public const OPTIONS = [
        'Powered with ❤ by Koharu Skin, based on Blessing Skin Server.',
        'Powered by Koharu Skin, based on Blessing Skin Server.',
        'Proudly powered by Koharu Skin, based on Blessing Skin Server.',
        '由 Koharu Skin ❤ 强力驱动，基于 Blessing Skin Server。',
        '采用 Koharu Skin 搭建，基于 Blessing Skin Server。',
        '使用 Koharu Skin 稳定运行，基于 Blessing Skin Server。',
        '自豪地采用 Koharu Skin，基于 Blessing Skin Server。',
    ];

    public static function current(): string
    {
        return self::OPTIONS[option_localized('copyright_prefer', 0)] ?? self::OPTIONS[0];
    }
}
