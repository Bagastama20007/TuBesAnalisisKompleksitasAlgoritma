#include <iostream>
#include <chrono>

using namespace std;

unsigned long long combinationIterative(int n, int r, long long &steps) {
    steps = 1;
    if (r < 0 || r > n) return 0;
    if (r == 0 || r == n) return 1;

    if (r > n - r) {
        r = n - r;
        steps++;
    }

    unsigned long long result = 1;
    for (int i = 1; i <= r; i++) {
        steps++;
        result = result * (n - i + 1) / i;
    }
    return result;
}

int main() {
    int n = 22, r = 11;
    long long steps = 0;

    auto start = chrono::high_resolution_clock::now();
    unsigned long long res = combinationIterative(n, r, steps);
    auto end = chrono::high_resolution_clock::now();

    chrono::duration<double, milli> elapsed = end - start;
    cout << "Combination Iterative C(" << n << ", " << r << ") = " << res << "\n";
    cout << "Operations   : " << steps << "\n";
    cout << "Running Time : " << elapsed.count() << " ms\n";
    return 0;
}