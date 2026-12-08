const J = b => `public class Main {
    public static void main(String[] args) {
        ${b}
    }
}`;
const C = (b, inc='') => `#include <stdio.h>${inc}

int main() {
    ${b}
    return 0;
}`;
const EXAMPLES = {
java: {
'Hello World': J('System.out.println("Hello, World!");'),
'Prime Number': J('int n = 29; boolean p = n > 1;\n        for (int i = 2; i * i <= n; i++) if (n % i == 0) p = false;\n        System.out.println(p ? "Prime" : "Not prime");'),
'Fibonacci Series': J('int a = 0, b = 1;\n        for (int i = 0; i < 10; i++) { System.out.print(a + " "); int t = a + b; a = b; b = t; }'),
'Factorial': J('long f = 1;\n        for (int i = 2; i <= 10; i++) f *= i;\n        System.out.println(f);'),
'Array Sorting': J('int[] a = {5, 2, 8, 1};\n        java.util.Arrays.sort(a);\n        System.out.println(java.util.Arrays.toString(a));'),
'Palindrome': J('String s = "level";\n        System.out.println(new StringBuilder(s).reverse().toString().equals(s));')},
python: {
'Hello World': 'print("Hello, World!")',
'Prime Number': 'n = 29\nprint(n > 1 and all(n % i for i in range(2, int(n**0.5) + 1)))',
'Fibonacci Series': 'a, b = 0, 1\nfor _ in range(10):\n    print(a, end=" ")\n    a, b = b, a + b',
'Factorial': 'import math\nprint(math.factorial(10))',
'List Operations': 'x = [5, 2, 8]\nx.append(1)\nprint(sorted(x), sum(x), max(x))',
'Palindrome': 's = "level"\nprint(s == s[::-1])'},
c: {
'Hello World': C(String.raw`printf("Hello, World!\n");`),
'Prime Number': C('int n = 29, p = n > 1;\n    for (int i = 2; i * i <= n; i++) if (n % i == 0) p = 0;\n    puts(p ? "Prime" : "Not prime");'),
'Fibonacci Series': C('int a = 0, b = 1;\n    for (int i = 0; i < 10; i++) { printf("%d ", a); int t = a + b; a = b; b = t; }'),
'Factorial': C('long long f = 1;\n    for (int i = 2; i <= 10; i++) f *= i;\n    printf("%lld", f);'),
'Array Sorting': C('int a[] = {5, 2, 8, 1};\n    for (int i = 0; i < 4; i++)\n        for (int j = 0; j < 3 - i; j++)\n            if (a[j] > a[j+1]) { int t = a[j]; a[j] = a[j+1]; a[j+1] = t; }\n    for (int i = 0; i < 4; i++) printf("%d ", a[i]);'),
'Palindrome': C('char s[] = "level";\n    int n = strlen(s), p = 1;\n    for (int i = 0; i < n / 2; i++) if (s[i] != s[n-1-i]) p = 0;\n    puts(p ? "true" : "false");', '\n#include <string.h>')}};
