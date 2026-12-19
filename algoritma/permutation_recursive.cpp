long long permutationRecursive(int n, int r) {
    if (r < 0 || r > n) {
        return 0;
    }
    if (r == 0) {
        return 1;
    }
    return n * permutationRecursive(n - 1, r - 1);
}