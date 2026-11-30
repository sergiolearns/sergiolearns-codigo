% Programa 5: la cónica girada
% Del artículo «Cónicas — práctica con MATLAB: el programa que reconoce una cónica, completa los cuadrados y la dibuja con sus elementos (como el de clase, pero a nuestra manera)»
% https://sergiolearns.com/conicas-practica/
% Programa 5: quitar el término xy de 5x^2 - 6xy + 5y^2 - 8 = 0
A = 5; B = -6; C = 5; F = -8;
if A == C
  theta = pi/4;                       % cot(2θ) = 0: 45° directamente
else
  theta = atan(B/(A - C))/2;          % tan(2θ) = B/(A - C)
end
co = cos(theta); si = sin(theta);
A2 = A*co^2 + B*si*co + C*si^2;
C2 = A*si^2 - B*si*co + C*co^2;
fprintf('Giro de %g grados: %gx''^2 + %gy''^2 = %g\n', rad2deg(theta), A2, C2, -F)
fprintf('Semiejes: %g y %g\n', sqrt(-F/A2), sqrt(-F/C2))
fimplicit(@(x, y) A*x.^2 + B*x.*y + C*y.^2 + F, [-3 3 -3 3])
hold on
plot([-2.5 2.5], [-2.5 2.5], '--')    % el eje x', girado 45°
axis equal
grid on
title('Elipse girada 45°')
hold off
