% Soluciones de los ejercicios, comprobadas en MATLAB
% Del artículo «Integral doble y en polares — ejercicios tipo examen con tiras, una rampa, un cambio de orden y un paraboloide en polares (y la opción que marqué sin escribir nada)»
% https://sergiolearns.com/integral-doble-y-polares-ejercicios/

syms x y r t
p1 = int(int(x + 2*y, y, 0, 1), x, 0, 2)
p2 = int(int(1, y, x^2, x), x, 0, 1)
p3 = int(int(x + 2*y, y, 0, x), x, 0, 2)
p4 = int(int(6 - 3*x - y, y, 0, 6 - 3*x), x, 0, 2)
p6 = int(int((9 - r^2)*r, r, 0, 3), t, 0, 2*pi)
