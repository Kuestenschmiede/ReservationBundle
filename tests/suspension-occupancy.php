<?php

require $argv[1];

use con4gis\ReservationBundle\Controller\C4gReservationOccupancyPlanController;

$controller = (new ReflectionClass(C4gReservationOccupancyPlanController::class))->newInstanceWithoutConstructor();
$calculate = new ReflectionMethod($controller, 'calculateOccupancy');
$date = [
    'start' => strtotime('2026-01-01 00:00:00'),
    'end' => strtotime('2026-01-01 23:59:59'),
    'caption' => 'Bezeichnung',
    'comment' => 'Kommentar',
    'company' => 'Firma',
    'showCaption' => false,
    'showComment' => false,
    'showCompany' => false,
    'color' => '',
    'priority' => 10,
];

foreach ([
    [[], ''],
    [['showCompany'], 'Firma'],
    [['showComment', 'showCompany'], 'Kommentar, Firma'],
    [['showCaption', 'showComment', 'showCompany'], 'Kommentar, Firma, Bezeichnung'],
    [['showCaption'], 'Bezeichnung'],
] as [$flags, $expected]) {
    $entry = $date;
    foreach ($flags as $flag) {
        $entry[$flag] = true;
    }
    $meta = ['validObjects' => [1], 'objectModels' => [], 'suspensionDates' => [$entry]];
    $result = $calculate->invoke($controller, [], [], 1, 1, 2026, $meta);
    if ($result[1]['text'] !== $expected) {
        fwrite(STDERR, 'Expected ' . var_export($expected, true) . ', got ' . var_export($result[1]['text'], true) . PHP_EOL);
        exit(1);
    }
}

fwrite(STDOUT, "Suspension occupancy text checks passed.\n");