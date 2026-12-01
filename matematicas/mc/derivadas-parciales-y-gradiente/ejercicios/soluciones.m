% Soluciones de los ejercicios, comprobadas en MATLAB
% Del artículo «Derivadas parciales y gradiente — ejercicios tipo examen con la resolución escrita, el vector que no medía 1 y el plano que olvidó la z (y la pregunta que acerté por casualidad)»
% https://sergiolearns.com/derivadas-parciales-y-gradiente-ejercicios/

syms x y z
f = 3*x^2 - x*y + y^2;
gP = double(subs(gradient(f, [x y]), [x y], [1 2]))';
v = [1 -1];
D3 = dot(gP, v / norm(v))          % pregunta 3: tiene que ser sqrt(2)/2
F = x*y + y*z + x*z - 11;
n = subs(gradient(F, [x y z]), [x y z], [1 2 3])'   % pregunta 5: el normal
d = n * [1; 2; 3]                  % término independiente: n · P
