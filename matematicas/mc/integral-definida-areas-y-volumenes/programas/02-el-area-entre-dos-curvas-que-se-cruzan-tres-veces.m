% Programa 2: el área entre dos curvas que se cruzan tres veces
% Del artículo «Integral definida: áreas y volúmenes de revolución — práctica con MATLAB: sumas de Riemann que se afinan, el área entre curvas que se cruzan y el jarrón girado en 3D (y la integral que daba cero)»
% https://sergiolearns.com/integral-definida-areas-y-volumenes-practica/
% Programa 2: área entre dos curvas que se cruzan, tramo a tramo
syms x
f = x^3 - 3*x;                     % la cúbica
g = x;                             % la recta
c = sort(double(solve(f == g, x)))'   % cortes, en orden y como números
mal = int(f - g, x, -2, 2)         % una sola integral: los tramos se anulan
A = 0;
for k = 1:length(c) - 1
    p = c(k); q = c(k + 1);        % el tramo [p, q]
    m = (p + q)/2;                 % un punto dentro del tramo
    if double(subs(f - g, x, m)) > 0
        tramo = int(f - g, x, p, q)    % arriba la cúbica
    else
        tramo = int(g - f, x, p, q)    % arriba la recta
    end
    A = A + tramo;                 % se acumula el área
end
A
fplot(f, [-2.5 2.5])               % las dos curvas para verlo
hold on
fplot(g, [-2.5 2.5])
hold off
grid on
