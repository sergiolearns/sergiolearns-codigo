% Programa 1: el polinomio que se pega al seno
% Del artículo «Taylor y series de potencias — práctica con MATLAB: polinomios que se pegan al seno, un error que se mide punto a punto y un seno programado como el de la calculadora (y el Order que no es el grado)»
% https://sergiolearns.com/taylor-y-series-de-potencias-practica/

syms x
grados = [1 3 5 7];          % los grados que vamos a comparar
puntos = [0.5 1 2];          % cerca, a media distancia y lejos de 0
for n = grados
    % 'Order' es el grado MÁS UNO: el primer término que se queda fuera
    P = taylor(sin(x), x, 'Order', n + 1);
    % subs mete los tres puntos a la vez; double pasa de simbólico a número
    errores = abs(double(subs(P, x, puntos)) - sin(puntos));
    fprintf('grado %d: %10.6f %10.6f %10.6f\n', n, errores);
end

P3 = taylor(sin(x), x, 'Order', 4);
P7 = taylor(sin(x), x, 'Order', 8);
fplot(sin(x), [-2*pi 2*pi])
hold on
fplot(P3, [-2*pi 2*pi], '--')
fplot(P7, [-2*pi 2*pi], '--')
axis([-2*pi 2*pi -2 2])
title('sin(x), P3 y P7')
hold off
