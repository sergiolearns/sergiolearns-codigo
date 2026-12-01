% Compruébalo en MATLAB (teoría)
% Del artículo «Extremos y optimización — teoría con la caja de envío más barata, el hessiano y los multiplicadores de Lagrange (y la caja cúbica que parecía perfecta)»
% https://sergiolearns.com/extremos-y-optimizacion/

syms x y
C = 4*x*y + 32/y + 32/x;                 % el coste con z = 16/(x y)
gradiente = subs(gradient(C, [x y]), [x y], [2 2])'   % tiene que ser (0, 0)
H = subs(hessian(C, [x y]), [x y], [2 2])             % la matriz hessiana en (2, 2)
D = det(H)                               % el discriminante
coste_minimo = subs(C, [x y], [2 2])
