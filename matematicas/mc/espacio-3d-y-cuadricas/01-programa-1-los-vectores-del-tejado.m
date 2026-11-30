% Programa 1: los vectores del tejado
% Del artículo «Espacio 3D y cuádricas — práctica con MATLAB: el plano del tejado por tres puntos, la recta que lo atraviesa y las cuádricas dibujadas con sus trazas (para girarlas hasta entenderlas)»
% https://sergiolearns.com/espacio-3d-y-cuadricas-practica/
% Programa 1: los vectores del panel del tejado
A = [2 0 0]; B = [0 3 0]; C = [0 0 6];
u = B - A                      % de A a B: final menos principio
v = C - A                      % de A a C
long = [norm(u), norm(v)]      % los módulos: lo que miden las aristas AB y AC
pe = dot(u, v)                 % producto escalar: si fuera 0, serían perpendiculares
alfa = acosd(pe/(norm(u)*norm(v)))   % el ángulo en la esquina A, en grados
n = cross(u, v)                % perpendicular a u y a v
comprueba = [dot(n, u), dot(n, v)]   % los dos tienen que dar 0
