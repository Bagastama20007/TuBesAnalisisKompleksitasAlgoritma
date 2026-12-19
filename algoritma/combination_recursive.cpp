long long combinationRecursive(int n, int r) {
    if (r < 0 || r > n) {
        return 0;
    }
    if (r == 0 || r == n) {
        return 1;
    }
    return combinationRecursive(n - 1, r - 1) + combinationRecursive(n - 1, r);
}