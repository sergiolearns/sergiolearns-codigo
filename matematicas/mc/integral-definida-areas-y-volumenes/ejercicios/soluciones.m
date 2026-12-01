% Comprobación de las seis preguntas tipo examen
% Del artículo «Integral definida: áreas y volúmenes de revolución — ejercicios tipo examen con Barrow, cortes, discos y arandelas (y el volumen al que le faltaba π)»
% https://sergiolearns.com/integral-definida-areas-y-volumenes-ejercicios/
syms x
p1 = int(3*sqrt(x) - 2/x^2, x, 1, 4)
p2 = int(x*sqrt(x^2 + 16), x, 0, 3)
p3 = int((4*x - x^2) - x^2, x, 0, 2)
p4 = int(1 - x^2, x, 0, 1) + int(x^2 - 1, x, 1, 2)
p5 = pi*int((x + 1)^2, x, 0, 2)
p6 = pi*int((2*x)^2 - (x^2)^2, x, 0, 2)
