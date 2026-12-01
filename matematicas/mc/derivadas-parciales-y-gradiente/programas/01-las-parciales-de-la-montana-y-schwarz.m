% Programa 1: las parciales de la montaña y la prueba de Schwarz
% Del artículo «Derivadas parciales y gradiente — práctica con MATLAB: el mapa de la montaña, sus flechas y el plano que se apoya en ella (y el gradiente que salía con la fila al revés)»
% https://sergiolearns.com/derivadas-parciales-y-gradiente-practica/

syms x y                       % x e y pasan a ser símbolos: MATLAB derivará fórmulas
h = 20 - x^2 - 2*y^2;          % la montaña (cientos de metros)
hx = diff(h, x)                % parcial en x: y se trata como una constante
hy = diff(h, y)                % parcial en y: x se trata como una constante
hP = subs([hx hy], [x y], [1 1])   % las dos evaluadas en P = (1, 1) a la vez
f = x^2*y^3 + exp(x*y);        % una función con productos y una exponencial
fx = diff(f, x)
fy = diff(f, y)
fxy = diff(fx, y);             % primero x, después y
fyx = diff(fy, x);             % primero y, después x
schwarz = simplify(fxy - fyx)  % si sale 0, las cruzadas son iguales
