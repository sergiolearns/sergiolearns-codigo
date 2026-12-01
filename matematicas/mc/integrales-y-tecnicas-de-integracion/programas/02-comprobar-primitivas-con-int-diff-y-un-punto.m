% Programa 2: comprobar primitivas con int, diff y un punto
% Del artículo «Integrales y técnicas de integración — práctica con MATLAB: la distancia desde las lecturas del móvil, primitivas comprobadas y la familia F(x) + C (y el C que no era cero)»
% https://sergiolearns.com/integrales-y-tecnicas-de-integracion-practica/
% Programa 2: tres maneras de comprobar una primitiva hecha a mano
syms x
f = x*exp(2*x);                      % 1) por partes, con u = x (ALPES: P antes que E)
F = exp(2*x)*(2*x - 1)/4;            % nuestra primitiva, hecha en papel
deriva = expand(diff(F, x))          % al derivarla (y desarrollar) tiene que volver f
g = (3*x + 2)/sqrt(x - 1);           % 2) cambio de variable con la x suelta
G = 2*(x - 1)^(3/2) + 10*sqrt(x - 1);
en5 = [double(subs(diff(G, x), x, 5)), double(subs(g, x, 5))]   % mismo número en x = 5
Gm = int(g, x)                       % la de MATLAB, escrita de otra forma
dGm = double(subs(Gm - G, x, 5))     % cuánto se diferencian en x = 5
q = integral(@(x) exp(x).*sin(x), 0, 1)        % 3) la integral que vuelve: número de referencia
H = @(x) exp(x).*(sin(x) - cos(x))/2;          % nuestra primitiva, como función anónima
barrow = H(1) - H(0)                           % F(1) - F(0) tiene que dar lo mismo que q
