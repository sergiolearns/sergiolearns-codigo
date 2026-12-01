% Compruébalo en MATLAB (teoría)
% Del artículo «Derivadas parciales y gradiente — teoría con el mapa del Pico de las Nieves, la regla de la cadena y el plano que toca la montaña (y la ladera que me engañó)»
% https://sergiolearns.com/derivadas-parciales-y-gradiente/

syms x y z
h = 20 - x^2 - 2*y^2;
g = gradient(h, [x y])               % el vector de las dos parciales
gP = subs(g, [x y], [1 1])           % el gradiente en P = (1, 1)
maxima = norm(double(gP))            % la máxima derivada direccional
u = [3 4] / norm([3 4]);             % la dirección (3, 4), hecha unitaria
Du = dot(double(gP), u)              % la derivada direccional hacia (3, 4)
F = x^2 + 2*y^2 + z - 20;            % la montaña como F(x, y, z) = 0
n = subs(gradient(F, [x y z]), [x y z], [1 1 17])'   % el vector normal
