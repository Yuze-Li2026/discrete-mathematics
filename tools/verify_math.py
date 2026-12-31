#!/usr/bin/env python3
"""Selected numerical examples, finite enumerations, and consistency checks; not a proof verifier."""

from fractions import Fraction
import itertools
import math
import sys


def verify_part1():
    # L01: n odd <=> n^2 == 1 (mod 8)
    for n in range(-100, 101):
        assert (n % 2 != 0) == ((n * n) % 8 == 1)

    # L02: Euler polynomial n^2 + n + 41 prime for 0..39, composite at 40
    def is_prime(x):
        return x >= 2 and all(x % d != 0 for d in range(2, int(x ** 0.5) + 1))

    assert all(is_prime(n * n + n + 41) for n in range(40))
    assert 40 * 40 + 40 + 41 == 41 * 41 == 1681
    for n in range(20):
        assert sum(k * (k + 1) for k in range(1, n + 1)) == n * (n + 1) * (n + 2) // 3

    # L03: recurrence a_n = 3 a_{n-1} - 2 a_{n-2}, a_0=0, a_1=1 => 2^n - 1
    a = [0, 1]
    for _ in range(15):
        a.append(3 * a[-1] - 2 * a[-2])
    assert all(a[n] == 2 ** n - 1 for n in range(len(a)))
    # Postage stamps 4a + 7b: 17 impossible, 18..100 all possible
    reachable = {4 * x + 7 * y for x in range(30) for y in range(20)}
    assert 17 not in reachable and all(n in reachable for n in range(18, 101))

    # L04: Pulverizer (252, 105) & (198, 126), linear congruence 14x == 8 (mod 30)
    assert math.gcd(252, 105) == 21 and (-2) * 252 + 5 * 105 == 21
    assert math.gcd(198, 126) == 18 and 2 * 198 - 3 * 126 == 18
    assert [x for x in range(30) if (14 * x - 8) % 30 == 0] == [7, 22]
    assert [x for x in range(30) if (14 * x - 9) % 30 == 0] == []

    # L05: RSA (p=5, q=11, N=55, e=3, d=27), repeated squaring, exercises
    assert all(pow(pow(m, 3, 55), 27, 55) == m for m in range(55))
    assert pow(7, 3, 55) == 13 and pow(13, 27, 55) == 7
    # A repeated prime does not meet RSA assumptions; even with ed congruent to 1 modulo phi(9)=6, a nonunit fails.
    assert (5 * 5 - 1) % 6 == 0 and pow(pow(3, 5, 9), 5, 9) != 3
    assert pow(3, 13, 17) == 12
    assert [x for x in range(30) if (21 * x - 15) % 30 == 0] == [5, 15, 25]
    assert pow(7, 2026, 15) == 4
    assert [x for x in range(35) if x % 5 == 2 and x % 7 == 3] == [17]


def verify_part2():
    # L06: 5-exam conflict graph edges & 3-coloring + Ex 4 (C7 independence & K3,3 vs prism)
    edges = [('A', 'B'), ('A', 'C'), ('B', 'C'), ('C', 'D'), ('D', 'E'), ('B', 'E')]
    col = {'A': 1, 'D': 1, 'B': 2, 'C': 3, 'E': 3}
    assert all(col[u] != col[v] for u, v in edges)
    c7_edges = {(i, (i + 1) % 7) for i in range(7)}
    c7_adj = lambda u, v: (u, v) in c7_edges or (v, u) in c7_edges
    max_ind_c7 = max(
        len(sub)
        for r in range(1, 8)
        for sub in itertools.combinations(range(7), r)
        if all(not c7_adj(u, v) for u, v in itertools.combinations(sub, 2))
    )
    assert max_ind_c7 == 3 and math.ceil(7 / max_ind_c7) == 3
    k33_edges = {(1, 2), (2, 3), (3, 4), (4, 5), (5, 6), (6, 1), (1, 4), (2, 5), (3, 6)}
    assert all((u % 2) != (v % 2) for u, v in k33_edges)

    # L07: 3x3 Gale-Shapley worked example -> {AY, BX, CZ}
    p_prefs = {'A': ['X', 'Y', 'Z'], 'B': ['X', 'Z', 'Y'], 'C': ['Y', 'X', 'Z']}
    r_prefs = {'X': ['B', 'A', 'C'], 'Y': ['A', 'C', 'B'], 'Z': ['C', 'B', 'A']}
    match = {'A': 'Y', 'B': 'X', 'C': 'Z'}
    inv = {v: k for k, v in match.items()}
    for p in p_prefs:
        for r in r_prefs:
            if match[p] != r:
                p_likes_r = p_prefs[p].index(r) < p_prefs[p].index(match[p])
                r_likes_p = r_prefs[r].index(p) < r_prefs[r].index(inv[r])
                assert not (p_likes_r and r_likes_p)

    # L08: enumerate every candidate spanning tree of the two lecture graphs.
    # A connected n-vertex graph with n-1 edges is a tree.
    def minimum_trees(vertices, edges):
        candidates = []
        for chosen in itertools.combinations(edges, len(vertices) - 1):
            reached = {vertices[0]}
            changed = True
            while changed:
                before = len(reached)
                for u, v, _ in chosen:
                    if u in reached or v in reached:
                        reached.update((u, v))
                changed = len(reached) != before
            if len(reached) == len(vertices):
                candidates.append((sum(w for _, _, w in chosen), frozenset((u, v) for u, v, _ in chosen)))
        best = min(weight for weight, _ in candidates)
        return best, {tree for weight, tree in candidates if weight == best}

    worked = [('A', 'B', 1), ('B', 'C', 2), ('D', 'E', 2), ('A', 'C', 3),
              ('C', 'D', 4), ('B', 'D', 5), ('C', 'E', 6)]
    exercise = [('A', 'B', 1), ('A', 'C', 4), ('B', 'C', 2), ('B', 'D', 5),
                ('C', 'D', 3), ('C', 'E', 6), ('D', 'E', 2), ('A', 'E', 9)]
    expected = {frozenset((('A', 'B'), ('B', 'C'), ('C', 'D'), ('D', 'E')))}
    assert minimum_trees('ABCDE', worked) == (9, expected)
    assert minimum_trees('ABCDE', exercise) == (8, expected)

    # L09: Butterfly 4-port half-swap congestion = 2; Beneš 4-port 2-coloring
    pi = {0: 0, 1: 2, 2: 1, 3: 3}
    upper, lower = {0, 3}, {1, 2}
    assert len({x // 2 for x in upper}) == 2 and len({pi[x] // 2 for x in upper}) == 2
    assert len({x // 2 for x in lower}) == 2 and len({pi[x] // 2 for x in lower}) == 2

    # L10: Directed adjacency matrix M^2_{AD} = 2
    # A=0, B=1, C=2, D=3: A->B, A->C, B->D, C->D
    M = [[0, 1, 1, 0], [0, 0, 0, 1], [0, 0, 0, 1], [0, 0, 0, 0]]
    M2 = [[sum(M[i][k] * M[k][j] for k in range(4)) for j in range(4)] for i in range(4)]
    assert M2[0][3] == 2

    # L11: compute earliest feasible finish times, independently enumerate paths,
    # and measure the peak concurrent task count on both lecture DAGs.
    def check_schedule(duration, edges, expected, peak):
        def paths(u):
            return [[u]] + [[u] + suffix for a, v in edges if a == u for suffix in paths(v)]

        finish = {}
        starts = {}
        for task, length in duration.items():
            starts[task] = max((finish[a] for a, b in edges if b == task), default=0)
            finish[task] = starts[task] + length
        assert all(finish[a] <= starts[b] for a, b in edges)
        assert max(finish.values()) == expected
        assert max(sum(duration[x] for x in path) for u in duration for path in paths(u)) == expected
        assert max(sum(starts[u] <= t < finish[u] for u in duration) for t in range(expected)) == peak

    check_schedule(dict(A=2, B=1, C=4, D=2, E=3),
                   [('A', 'C'), ('B', 'C'), ('B', 'D'), ('C', 'E'), ('D', 'E')], 9, 2)
    check_schedule(dict(A=3, B=2, C=4, D=2, E=3, F=2),
                   [('A', 'C'), ('B', 'C'), ('B', 'D'), ('C', 'E'), ('D', 'E'), ('D', 'F'), ('E', 'F')], 12, 2)


def verify_part3():
    # L12: sum k*2^k = (n-1)*2^(n+1) + 2; Book stacking H_4/2 = 25/24
    for n in range(1, 15):
        assert sum(k * (2 ** k) for k in range(1, n + 1)) == (n - 1) * (2 ** (n + 1)) + 2
        assert sum(Fraction(1, j) for i in range(1, n + 1) for j in range(i, n + 1)) == n
    H4 = sum(Fraction(1, k) for k in range(1, 5))
    assert H4 / 2 == Fraction(25, 24)

    # L13: Integral bounds for H_n and ln(n!)
    for n in [1, 5, 10, 50]:
        Hn = sum(1.0 / k for k in range(1, n + 1))
        assert math.log(n + 1) <= Hn <= 1.0 + math.log(n)
        fact = math.factorial(n)
        assert math.e * ((n / math.e) ** n) <= fact <= math.e * n * ((n / math.e) ** n)

    # L14: Median-of-Medians Akra-Bazzi root p in (0.839, 0.840)
    f = lambda p: (1 / 5) ** p + (7 / 10) ** p - 1.0
    assert f(0.839) > 0 and f(0.840) < 0
    # Ex 1: T(n) = 4T(n/2) + n^2, T(1) = 1 => n^2(1 + log2 n)
    T = {1: 1}
    for h in range(1, 10):
        n = 2 ** h
        T[n] = 4 * T[n // 2] + n * n
        assert T[n] == n * n * (1 + h)

    # L15: Linear recurrences
    # a_n = 4a_{n-1} - 4a_{n-2} + 2^n, a_0=1, a_1=6 => (n+1)(n+2)/2 * 2^n
    a = [1, 6]
    for n in range(2, 12):
        a.append(4 * a[-1] - 4 * a[-2] + 2 ** n)
    assert all(a[n] == (n + 1) * (n + 2) // 2 * (2 ** n) for n in range(len(a)))
    # Ex 1: a_n = 3a_{n-1} + 2, a_0 = 1 => 2*3^n - 1
    b = [1]
    for _ in range(10):
        b.append(3 * b[-1] + 2)
    assert all(b[n] == 2 * (3 ** n) - 1 for n in range(len(b)))

    # L16: Stars & Bars, non-adjacent seating, Poker hands, BOOKKEEPER
    comb = lambda n, k: math.factorial(n) // (math.factorial(k) * math.factorial(n - k))
    assert comb(10, 2) - comb(7, 2) == 24
    assert comb(9, 4) == 126 and comb(8, 4) + comb(7, 3) == 105
    assert comb(13, 2) * (comb(4, 2) ** 2) * 44 == 123552
    assert 13 * comb(4, 3) * 12 * comb(4, 2) == 3744
    assert math.factorial(10) // (1 * 2 * 2 * 6 * 1 * 1) == 151200
    assert comb(8, 3) - 4 * comb(5, 3) == 16

    # L17: Derangements D_5 = 44, Inclusion-Exclusion Ex 1 = 5796, OGF Ex = 3 & 5
    D5 = sum((-1) ** k * comb(5, k) * math.factorial(5 - k) for k in range(6))
    assert D5 == 44
    assert 3 ** 8 - 3 * (2 ** 8) + 3 == 5796
    sols = [(x, y, z) for x in range(3) for y in range(0, 8, 2) for z in range(2) if x + y + z == 7]
    assert sols == [(0, 6, 1), (1, 6, 0), (2, 4, 1)]


def verify_part4():
    # L18: Non-transitive dice A={2,6,7}, B={1,5,9}, C={3,4,8}
    A, B, C = [2, 6, 7], [1, 5, 9], [3, 4, 8]
    beat = lambda X, Y: sum(1 for x in X for y in Y if x > y)
    assert beat(A, B) == 5 and beat(B, C) == 5 and beat(C, A) == 5
    # Min of two dice == 3 => 7/36
    assert sum(1 for i in range(1, 7) for j in range(1, 7) if min(i, j) == 3) == 7

    # L19: Factory Bayes = 8/17; Medical Bayes = 11/122; Two positive tests = 363/400
    assert Fraction(8, 1000) / (Fraction(9, 1000) + Fraction(8, 1000)) == Fraction(8, 17)
    p_s = Fraction(1, 1000)
    p_pos_s = Fraction(99, 100)
    p_pos_ns = Fraction(1, 100)
    post1 = (p_s * p_pos_s) / (p_s * p_pos_s + (1 - p_s) * p_pos_ns)
    assert post1 == Fraction(11, 122)
    post2 = (post1 * p_pos_s) / (post1 * p_pos_s + (1 - post1) * p_pos_ns)
    assert post2 == Fraction(363, 400)
    assert Fraction(24, 1000) / (Fraction(14, 1000) + Fraction(24, 1000)) == Fraction(12, 19)

    # L20: Hash collision (4 in 8 => 151/256; 5 in 16 => 4097/8192); Birthday n=23 > 0.5
    assert 1 - Fraction(8 * 7 * 6 * 5, 8 ** 4) == Fraction(151, 256)
    assert 1 - Fraction(16 * 15 * 14 * 13 * 12, 16 ** 5) == Fraction(4097, 8192)
    no_coll_23 = 1.0
    for j in range(23):
        no_coll_23 *= (365 - j) / 365.0
    assert abs((1.0 - no_coll_23) - 0.507297) < 1e-4

    # L21: Hypergeometric 30/91 vs Bin(4, 1/3) 8/27; Bin(6, 0.2)
    comb = lambda n, k: math.factorial(n) // (math.factorial(k) * math.factorial(n - k))
    assert Fraction(comb(5, 2) * comb(10, 2), comb(15, 4)) == Fraction(30, 91)
    assert comb(4, 2) * Fraction(1, 3) ** 2 * Fraction(2, 3) ** 2 == Fraction(8, 27)
    p_ge1 = 1 - Fraction(4, 5) ** 6
    p_eq1 = 6 * Fraction(1, 5) * Fraction(4, 5) ** 5
    assert p_eq1 / p_ge1 == Fraction(2048, 3843)

    # L22: Balls-in-bins b=m=3 => 19/9; Coupon collector n=5 => 137/12; partial (10,5) => 1627/252
    assert 3 * (1 - Fraction(2, 3) ** 3) == Fraction(19, 9)
    assert 5 * sum(Fraction(1, j) for j in range(1, 6)) == Fraction(137, 12)
    assert sum(Fraction(10, 10 - k + 1) for k in range(1, 6)) == Fraction(1627, 252)

    # L23: Hat-Check variance == 1 for n=2..6; Adjacent HH pairs variance == (5n-7)/16
    for n in range(2, 7):
        perms = list(itertools.permutations(range(n)))
        vals = [sum(1 for i, x in enumerate(p) if i == x) for p in perms]
        mu = Fraction(sum(vals), len(vals))
        var = Fraction(sum((v - mu) ** 2 for v in vals), len(vals))
        assert mu == 1 and var == 1
    for n in range(2, 6):
        seqs = list(itertools.product([0, 1], repeat=n))
        vals = [sum(1 for i in range(n - 1) if s[i] == 1 and s[i + 1] == 1) for s in seqs]
        mu = Fraction(sum(vals), len(vals))
        var = Fraction(sum((v - mu) ** 2 for v in vals), len(vals))
        assert mu == Fraction(n - 1, 4) and var == Fraction(5 * n - 7, 16)

    # L24: Polling n=3125 & 5556; Chernoff coin flips & 200 requests
    assert math.ceil(1.0 / (4 * 0.04 ** 2 * 0.05)) == 3125
    assert math.ceil(1.0 / (4 * 0.03 ** 2 * 0.05)) == 5556
    chernoff_100 = ((10 / 7) ** 100) * ((7 / 13) ** 65)
    assert abs(chernoff_100 - 0.0104) < 2e-4
    chernoff_200 = (1.04 ** 200) / (5 ** 10)
    assert abs(chernoff_200 - 0.000261) < 2e-6

    # L25: Gambler's Ruin & PageRank
    def ruin(i, N, p):
        q = 1 - p
        r = q / p
        u = (1 - r ** i) / (1 - r ** N)
        t = (i - N * u) / (q - p)
        return u, t

    u2, _ = ruin(2, 4, Fraction(2, 3))
    assert u2 == Fraction(4, 5)
    u3, t3 = ruin(3, 9, Fraction(1, 3))
    assert u3 == Fraction(1, 73) and t3 == Fraction(630, 73)
    # 3-node PageRank with d=4/5: (61/159, 35/159, 63/159)
    piA, piB, piC = Fraction(61, 159), Fraction(35, 159), Fraction(63, 159)
    assert piA + piB + piC == 1
    assert piA == Fraction(1, 15) + Fraction(4, 5) * piC
    assert piB == Fraction(1, 15) + Fraction(2, 5) * piA
    assert piC == Fraction(1, 15) + Fraction(2, 5) * piA + Fraction(4, 5) * piB
    # A -> B, B dangling: redistribute B uniformly, then apply d=4/5.
    # A zero transition row plus teleportation alone has row sum 1/5, not 1.
    transition = [(Fraction(1, 10), Fraction(9, 10)), (Fraction(1, 2), Fraction(1, 2))]
    stationary = (Fraction(5, 14), Fraction(9, 14))
    assert all(sum(row) == 1 for row in transition)
    assert tuple(sum(stationary[i] * transition[i][j] for i in range(2)) for j in range(2)) == stationary


def main():
    verify_part1()
    verify_part2()
    verify_part3()
    verify_part4()
    print('Selected numerical and finite consistency checks across Lectures 01-25 PASSED (not a proof verification).')
    return 0


if __name__ == '__main__':
    sys.exit(main())
