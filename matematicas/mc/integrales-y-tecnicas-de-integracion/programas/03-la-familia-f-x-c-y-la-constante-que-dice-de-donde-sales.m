% Programa 3: la familia F(x) + C y la constante que dice de dónde sales
% Del artículo «Integrales y técnicas de integración — práctica con MATLAB: la distancia desde las lecturas del móvil, primitivas comprobadas y la familia F(x) + C (y el C que no era cero)»
% https://sergiolearns.com/integrales-y-tecnicas-de-integracion-practica/
% Programa 3: la familia de primitivas y la condición inicial
syms x
for C = -2:1:2                     % cinco primitivas de f(x) = x
    fplot(x^2/2 + C, [-3 3])       % la misma parábola, subida o bajada C unidades
    hold on
end
hold off
title('x^2/2 + C')
syms C                             % ahora C es una incógnita simbólica
s = int(6 - 6*exp(-x/5), x) + C;   % primitiva de la velocidad más la constante
Cval = solve(subs(s, x, 0) == 100, C)   % condición: a los 0 s estoy a 100 m
s = subs(s, C, Cval)               % la posición con su C
s20 = double(subs(s, x, 20))       % dónde estoy a los 20 s
