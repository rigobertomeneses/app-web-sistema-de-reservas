<?php

return [
    'when' => 'dddd D [at] HH:mm',
    'late' => 'It counted as a late cancellation.',
    'created' => ['title' => 'New booking', 'body' => ':business booked :service for you on :when with :staff.'],
    'confirmed' => ['title' => 'Booking confirmed', 'body' => ':business confirmed your :service on :when.'],
    'cancelled' => ['title' => 'Booking cancelled', 'body' => ':business cancelled your :service on :when.'],
    'cancelled_by_you' => ['title' => 'Booking cancelled', 'body' => 'You cancelled :service on :when.'],
    'rescheduled' => ['title' => 'Booking moved', 'body' => ':business moved your :service to :when with :staff.'],
    'rescheduled_by_you' => ['title' => 'Booking moved', 'body' => 'You moved :service to :when with :staff.'],
    'reminder' => ['title' => 'Reminder', 'body' => 'You have :service on :when with :staff.'],
];
