<?php

// Spanish messages for the rules this API uses. English comes from the framework.
return [
    'after' => 'El campo :attribute debe ser una fecha posterior a :date.',
    'after_or_equal' => 'El campo :attribute debe ser una fecha igual o posterior a :date.',
    'boolean' => 'El campo :attribute debe ser verdadero o falso.',
    'confirmed' => 'La confirmación de :attribute no coincide.',
    'date' => 'El campo :attribute no es una fecha válida.',
    'date_format' => 'El campo :attribute debe tener el formato :format.',
    'email' => 'El campo :attribute debe ser un correo válido.',
    'enum' => 'El valor elegido para :attribute no es válido.',
    'exists' => 'El valor elegido para :attribute no existe.',
    'in' => 'El valor elegido para :attribute no es válido.',
    'integer' => 'El campo :attribute debe ser un número entero.',
    'max' => [
        'numeric' => 'El campo :attribute no puede ser mayor que :max.',
        'string' => 'El campo :attribute no puede tener más de :max caracteres.',
    ],
    'min' => [
        'numeric' => 'El campo :attribute debe ser al menos :min.',
        'string' => 'El campo :attribute debe tener al menos :min caracteres.',
    ],
    'required' => 'El campo :attribute es obligatorio.',
    'string' => 'El campo :attribute debe ser texto.',
    'unique' => 'Ese :attribute ya está registrado.',

    'custom' => [
        'starts_at' => ['after' => 'Elige una fecha y hora futura.'],
    ],

    'attributes' => [
        'name' => 'nombre',
        'email' => 'correo',
        'password' => 'contraseña',
        'device_name' => 'dispositivo',
        'service_id' => 'servicio',
        'staff_member_id' => 'profesional',
        'customer_id' => 'cliente',
        'starts_at' => 'fecha y hora',
        'notes' => 'notas',
        'description' => 'descripción',
        'duration_minutes' => 'duración',
        'price_cents' => 'precio',
        'active' => 'activo',
        'status' => 'estado',
        'from' => 'desde',
        'to' => 'hasta',
        'date' => 'fecha',
        'search' => 'búsqueda',
        'per_page' => 'cantidad por página',
    ],
];
