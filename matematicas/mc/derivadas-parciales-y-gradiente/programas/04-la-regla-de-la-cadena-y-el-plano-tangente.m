% Programa 4: la regla de la cadena por un sendero y el plano tangente
% Del artículo «Derivadas parciales y gradiente — práctica con MATLAB: el mapa de la montaña, sus flechas y el plano que se apoya en ella (y el gradiente que salía con la fila al revés)»
% https://sergiolearns.com/derivadas-parciales-y-gradiente-practica/

syms x y z t
h = 20 - x^2 - 2*y^2;
xt = 1 + t;  yt = 1 - t;                 % el sendero: cada hora, 1 km al este y 1 km al sur
ht = subs(h, [x y], [xt yt]);            % la altura a lo largo del sendero, en función de t
directa = subs(diff(ht, t), t, 0)        % camino 1: sustituir, derivar y evaluar en t = 0
hx = diff(h, x);  hy = diff(h, y);
cadena = subs(hx*diff(xt, t) + hy*diff(yt, t), [x y t], [1 1 0])   % camino 2: la regla
F = x^2 + 2*y^2 + z - 20;                % la montaña como F(x, y, z) = 0
n = subs(gradient(F, [x y z]), [x y z], [1 1 17])'   % vector normal en (1, 1, 17)
plano = 17 - n(1)*(x - 1) - n(2)*(y - 1)             % despejar z (aquí C = n(3) = 1)
fsurf(h, [-2.5 2.5 -2.5 2.5])            % la montaña
hold on
fsurf(plano, [0.5 1.5 0.5 1.5])          % un trozo del plano, alrededor de P
s = linspace(-0.5, 0.5, 2);
plot3(1 + 2*s, 1 + 4*s, 17 + s, 'k', 'LineWidth', 2)   % la recta normal: (1,1,17) + s(2,4,1)
title('La montaña y su plano tangente en P')
