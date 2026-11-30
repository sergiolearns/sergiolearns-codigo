% Pruébalo en el entorno de MATLAB
% Del artículo «Cónicas — práctica con MATLAB: el programa que reconoce una cónica, completa los cuadrados y la dibuja con sus elementos (como el de clase, pero a nuestra manera)»
% https://sergiolearns.com/conicas-practica/
A = 9; C = 4; D = -18; E = 8; F = -23;    % cambia aquí tu cónica (sin xy)
h = -D/(2*A); k = -E/(2*C); R = A*h^2 + C*k^2 - F;
fprintf('Centro (%g, %g); denominadores %g y %g\n', h, k, R/A, R/C)
fimplicit(@(x, y) A*x.^2 + C*y.^2 + D*x + E*y + F, [h-6 h+6 k-6 k+6])
axis equal
grid on
