% Compruébalo en MATLAB
% Del artículo «Cónicas — ejercicios tipo examen con la resolución escrita de cada pregunta, la cónica que se vuelve dos rectas y la elipse girada (y por qué marcar sin escribir no cuenta)»
% https://sergiolearns.com/conicas-ejercicios/
% Columnas: A C D E F de Ax^2 + Cy^2 + Dx + Ey + F = 0 (preguntas 1, 2, 4 y 5)
M = [4 1 -8 2 1; 1 1 10 -4 4; 9 25 36 -50 -164; -16 9 -32 -36 -124];
for i = 1:size(M, 1)
  A = M(i,1); C = M(i,2); D = M(i,3); E = M(i,4); F = M(i,5);
  h = -D/(2*A); k = -E/(2*C); R = A*h^2 + C*k^2 - F;
  fprintf('centro (%g, %g)   denominadores: %g (x) y %g (y)\n', h, k, R/A, R/C)
end
