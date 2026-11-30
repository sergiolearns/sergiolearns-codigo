% Programa 2: el plano por tres puntos, con su comprobación
% Del artículo «Espacio 3D y cuádricas — práctica con MATLAB: el plano del tejado por tres puntos, la recta que lo atraviesa y las cuádricas dibujadas con sus trazas (para girarlas hasta entenderlas)»
% https://sergiolearns.com/espacio-3d-y-cuadricas-practica/
% Programa 2: plano por tres puntos
planoPor3([2 0 0], [0 3 0], [0 0 6])     % el panel del tejado
planoPor3([1 0 1], [2 1 0], [0 2 3])     % otro plano cualquiera

function planoPor3(A, B, C)
  n = cross(B - A, C - A);               % normal: perpendicular a AB y a AC
  g = gcd(gcd(n(1), n(2)), n(3));        % máximo común divisor (coordenadas enteras)
  n = n / g;                             % la normal más sencilla
  d = -dot(n, A);                        % para que A cumpla ax + by + cz + d = 0
  fprintf('\nPlano: %gx %+gy %+gz %+g = 0\n', n(1), n(2), n(3), d)
  fprintf('  normal (%g, %g, %g)\n', n(1), n(2), n(3))
  P = [A; B; C];                         % los tres puntos, uno por fila
  for i = 1:3
    fprintf('  punto %d: %g\n', i, dot(n, P(i,:)) + d)   % tiene que dar 0
  end
  cortes = -d ./ n                       % dónde corta a los ejes x, y, z
end
