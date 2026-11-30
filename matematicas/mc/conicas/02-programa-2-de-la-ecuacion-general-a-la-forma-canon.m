% Programa 2: de la ecuación general a la forma canónica
% Del artículo «Cónicas — práctica con MATLAB: el programa que reconoce una cónica, completa los cuadrados y la dibuja con sus elementos (como el de clase, pero a nuestra manera)»
% https://sergiolearns.com/conicas-practica/
% Programa 2: de la ecuación general a la canónica (sin término xy; A y C distintos de 0)
canonica(24, 25, -96, 0, -2304)      % la órbita del satélite
canonica(4, -9, -16, -54, -101)      % la sonda
canonica(4, -9, -16, -54, 7)         % la misma, con otro número suelto
canonica(1, 1, -6, 4, 20)            % una «circunferencia» imposible

function canonica(A, C, D, E, F)
  fprintf('\n%gx^2 %+gy^2 %+gx %+gy %+g = 0\n', A, C, D, E, F)
  h = -D/(2*A);                      % el centro anula cada paréntesis
  k = -E/(2*C);
  R = A*h^2 + C*k^2 - F;             % lo que queda a la derecha tras completar
  fprintf('  completando: %g%s^2 %+g%s^2 = %g\n', A, par('x', h), C, par('y', k), R)
  if R == 0
    disp('  degenerada: un punto o dos rectas'); return
  end
  p = R/A; q = R/C;                  % los denominadores (pueden salir negativos)
  if p < 0 && q < 0
    disp('  degenerada: ningún punto (suma de cuadrados = negativo)'); return
  end
  if p > 0 && q > 0                  % elipse (o circunferencia)
    fprintf('  canónica:   %s^2/%g + %s^2/%g = 1\n', par('x', h), p, par('y', k), q)
    a = sqrt(max(p, q)); b = sqrt(min(p, q)); c = sqrt(abs(p - q));
    fprintf('  elipse: centro (%g, %g), a = %.4f, b = %.4f, c = %.4f, e = %.4f\n', h, k, a, b, c, c/a)
  elseif p > 0                       % el más va con la x: ramas a izquierda y derecha
    fprintf('  canónica:   %s^2/%g - %s^2/%g = 1\n', par('x', h), p, par('y', k), -q)
    a = sqrt(p); b = sqrt(-q); c = sqrt(p - q);
    fprintf('  hipérbola horizontal: centro (%g, %g), a = %.4f, b = %.4f, c = %.4f, e = %.4f\n', h, k, a, b, c, c/a)
  else                               % el más va con la y: ramas arriba y abajo
    fprintf('  canónica:   %s^2/%g - %s^2/%g = 1\n', par('y', k), q, par('x', h), -p)
    a = sqrt(q); b = sqrt(-p); c = sqrt(q - p);
    fprintf('  hipérbola vertical: centro (%g, %g), a = %.4f, b = %.4f, c = %.4f, e = %.4f\n', h, k, a, b, c, c/a)
  end
end

function s = par(v, h)               % escribe (x - 2) o (y + 3), con el signo bien
  if h >= 0
    s = sprintf('(%s - %g)', v, h);
  else
    s = sprintf('(%s + %g)', v, -h);
  end
end
