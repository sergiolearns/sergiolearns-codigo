% Programa 1: sumas de Riemann que se afinan
% Del artículo «Integral definida: áreas y volúmenes de revolución — práctica con MATLAB: sumas de Riemann que se afinan, el área entre curvas que se cruzan y el jarrón girado en 3D (y la integral que daba cero)»
% https://sergiolearns.com/integral-definida-areas-y-volumenes-practica/
% Programa 1: sumas de Riemann del perfil del jarrón, cada vez más finas
f = @(x) 3 + x - x.^2/12;          % perfil (cm); con .^ acepta vectores
exacta = 60;                       % el área exacta, por Barrow (teoría)
for n = [3 6 12 24 48]
    dx = 12/n;                     % anchura de cada rectángulo
    xi = 0:dx:12-dx;               % extremos izquierdos de los n trozos
    izq = sum(f(xi))*dx;           % altura en el extremo izquierdo
    der = sum(f(xi + dx))*dx;      % altura en el extremo derecho
    med = sum(f(xi + dx/2))*dx;    % altura en el punto medio
    fprintf('n = %2d  izq = %7.3f  der = %7.3f  medio = %7.4f  error = %.4f\n', n, izq, der, med, abs(med - exacta))
end
dx = 2;                            % el dibujo: 6 rectángulos de anchura 2
for k = 0:5
    x0 = k*dx;                     % extremo izquierdo del rectángulo k
    h = f(x0 + dx/2);              % su altura, en el punto medio
    fill([x0 x0+dx x0+dx x0], [0 0 h h], 'c')
    hold on
end
fplot(f, [0 12])                   % el perfil por encima
hold off
title('n = 6, punto medio')
