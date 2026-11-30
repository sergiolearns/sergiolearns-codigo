% Programa 4: un seno como el de la calculadora
% Del artículo «Taylor y series de potencias — práctica con MATLAB: polinomios que se pegan al seno, un error que se mide punto a punto y un seno programado como el de la calculadora (y el Order que no es el grado)»
% https://sergiolearns.com/taylor-y-series-de-potencias-practica/

angulos = [0.5 2 10 -7 100];
for a = angulos
    % ángulo, mi seno, el de MATLAB y la diferencia
    fprintf('%8.2f  %12.8f  %12.8f  %10.2e\n', a, mi_seno(a), sin(a), abs(mi_seno(a) - sin(a)));
end
peor = 0;
for t = linspace(-20, 20, 4001)       % 4001 ángulos entre -20 y 20
    peor = max(peor, abs(mi_seno(t) - sin(t)));
end
peor

function y = mi_seno(x)
    x = mod(x + pi, 2*pi) - pi;   % 1) quitar vueltas: x pasa a [-pi, pi)
    signo = 1;
    if x < 0                      % 2) sin(-x) = -sin(x)
        x = -x;
        signo = -1;
    end
    if x > pi/2                   % 3) sin(pi - x) = sin(x)
        x = pi - x;
    end
    % 4) ahora 0 <= x <= pi/2: el polinomio de grado 7 basta
    y = signo * (x - x^3/6 + x^5/120 - x^7/5040);
end
