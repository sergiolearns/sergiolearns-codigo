% Programa 3: la recta que atraviesa el tejado y la distancia
% Del artículo «Espacio 3D y cuádricas — práctica con MATLAB: el plano del tejado por tres puntos, la recta que lo atraviesa y las cuádricas dibujadas con sus trazas (para girarlas hasta entenderlas)»
% https://sergiolearns.com/espacio-3d-y-cuadricas-practica/
% Programa 3: la barra perpendicular al panel y la distancia
n = [3 2 1]; d = -6;                    % plano 3x + 2y + z - 6 = 0
P0 = [0 0 0];                           % de dónde sale la barra
t = -(dot(n, P0) + d)/dot(n, n)         % sustituir P0 + t*n en el plano y despejar t
pie = P0 + t*n                          % donde la barra toca el panel
largo = norm(pie - P0)                  % lo que mide la barra
formula = abs(dot(n, P0) + d)/norm(n)   % la fórmula de la distancia
% El plano mediador entre las antenas P y Q
P = [1 2 0]; Q = [3 0 4];
M = (P + Q)/2                           % punto medio
nm = (Q - P)/2                          % normal: la dirección PQ (dividida entre 2)
dm = -dot(nm, M)
