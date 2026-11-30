% La sonda: hipérbola con sus asíntotas (programa 4, segunda parte)
% Del artículo «Cónicas — práctica con MATLAB: el programa que reconoce una cónica, completa los cuadrados y la dibuja con sus elementos (como el de clase, pero a nuestra manera)»
% https://sergiolearns.com/conicas-practica/
% La sonda: hipérbola horizontal con sus asíntotas
A = 4; C = -9; D = -16; E = -54; F = -101;
f = @(x, y) A*x.^2 + C*y.^2 + D*x + E*y + F;
h = -D/(2*A); k = -E/(2*C); R = A*h^2 + C*k^2 - F;
a = sqrt(R/A); b = sqrt(-R/C); c = sqrt(a^2 + b^2);
fprintf('a = %g, b = %g, c = %.4f, asíntotas: pendiente ±%.4f\n', a, b, c, b/a)
fimplicit(f, [-8 12 -13 7])
hold on
xs = [-8 12];
plot(xs, k + b/a*(xs - h), '--')        % asíntota de pendiente +b/a
plot(xs, k - b/a*(xs - h), '--')        % asíntota de pendiente -b/a
plot([h-c h+c], [k k], 'ro')            % focos
plot([h-a h+a], [k k], 'ko')            % vértices
axis equal
grid on
title('La sonda y sus asíntotas')
hold off
