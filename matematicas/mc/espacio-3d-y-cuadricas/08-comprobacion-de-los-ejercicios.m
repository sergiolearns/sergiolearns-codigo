% Compruébalo en MATLAB
% Del artículo «Espacio 3D y cuádricas — ejercicios tipo examen con planos por tres puntos, rectas que atraviesan planos y cuádricas que hay que completar antes de nombrar (y el signo del medio del producto vectorial)»
% https://sergiolearns.com/espacio-3d-y-cuadricas-ejercicios/
% Pregunta 4: plano por P, Q y R
P = [1 1 0]; Q = [0 2 1]; R = [2 0 3];
n = cross(Q - P, R - P), d = -dot(n, P)
% Pregunta 6: distancia de (1, 2, 3) a 2x - y + 2z - 3 = 0
D = abs(dot([2 -1 2], [1 2 3]) - 3)/norm([2 -1 2])
% Pregunta 9: recta por (1, 0, 2) perpendicular a x + 2y - z = 5
m = [1 2 -1]; P0 = [1 0 2];
t = (5 - dot(m, P0))/dot(m, m), corte = P0 + t*m
