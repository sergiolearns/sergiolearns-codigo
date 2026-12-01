% Soluciones de los ejercicios, comprobadas en MATLAB
% Del artículo «Extremos y optimización — ejercicios tipo examen con la resolución escrita, el máximo escondido en una esquina y el λ que no hacía falta (y el punto de silla que llamé máximo)»
% https://sergiolearns.com/extremos-y-optimizacion-ejercicios/

syms x y lam
f = x^3 + y^3 - 3*x*y;
D = det(hessian(f, [x y]))                     % el discriminante con x e y dentro
D_en_0_0 = subs(D, [x y], [0 0])               % negativo: silla
D_en_1_1 = subs(D, [x y], [1 1])               % positivo: mirar fxx
fxx_en_1_1 = subs(diff(f, x, 2), [x y], [1 1])
[lam0, x0, y0] = solve(y - 2*lam == 0, x - lam == 0, 2*x + y - 12 == 0)   % pregunta 6
