% Compruébalo en MATLAB: los bloques de la teoría, en orden
% Del artículo «Integral definida: áreas y volúmenes de revolución — teoría con un jarrón torneado, sumas de Riemann, la regla de Barrow y discos y arandelas (y el volumen que me salió negativo)»
% https://sergiolearns.com/integral-definida-areas-y-volumenes/
syms x
f = @(x) 3 + x - x.^2/12;   % el perfil del jarrón (cm)
for n = [3 12 48]
    dx = 12/n;              % anchura de cada rectángulo
    xm = dx/2:dx:12;        % puntos medios de los n trozos
    S = sum(f(xm))*dx       % suma de Riemann con el punto medio
end

syms x
g = 3 + x - x^2/12;
A = int(g, x, 0, 12)

c = solve(x + 2 == x^2, x)
Aent = int((x + 2) - x^2, x, -1, 2)

V = pi*int(g^2, x, 0, 12)
Vn = double(V)

syms x
g = 3 + x - x^2/12;                        % perfil del jarrón
area = int(g, x, 0, 12)                    % área bajo el perfil (cm^2)
macizo = pi*int(g^2, x, 0, 12)             % discos (cm^3)
arcilla = pi*int(g^2 - (g - 1)^2, x, 0, 12)   % arandelas: pared de 1 cm
[X, T] = meshgrid(linspace(0, 12, 25), linspace(0, 2*pi, 30));
R = 3 + X - X.^2/12;                       % radio en cada x
surf(X, R.*cos(T), R.*sin(T))              % cada x es un círculo de radio R
axis equal
