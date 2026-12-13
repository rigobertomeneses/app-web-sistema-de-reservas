<?php

return [
    'when' => 'dddd D [a las] HH:mm',
    'late' => 'Contó como cancelación tardía.',
    'created' => ['title' => 'Nueva reserva', 'body' => ':business te reservó :service para el :when con :staff.'],
    'confirmed' => ['title' => 'Reserva confirmada', 'body' => ':business confirmó tu :service del :when.'],
    'cancelled' => ['title' => 'Reserva cancelada', 'body' => ':business canceló tu :service del :when.'],
    'cancelled_by_you' => ['title' => 'Reserva cancelada', 'body' => 'Cancelaste :service del :when.'],
    'rescheduled' => ['title' => 'Reserva movida', 'body' => ':business movió tu :service al :when con :staff.'],
    'rescheduled_by_you' => ['title' => 'Reserva movida', 'body' => 'Moviste :service al :when con :staff.'],
    'reminder' => ['title' => 'Recordatorio', 'body' => 'Tienes :service el :when con :staff.'],
];
