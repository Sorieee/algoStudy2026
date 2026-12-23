//
// Created by Administrator on 2026/12/23.
//
#include <bits/stdc++.h>
using namespace std;
class Solution {
public:
    int parent[1005];
    int rank[1005];
    void init(int n) {
        for (int i = 0; i < n; i++) {
            parent[i] = i;
            rank[i] = 0;
        }
    }
    int find(int x) {
        if (x == parent[x]) {
            return x;
        }
        return parent[x] = find(parent[x]);
    }

    void unionIt(int x, int y) {
        int rx = find(x);
        int ry = find(y);
        if (rx == ry) {
            return;
        }
        if (rank[rx] < rank[ry]) {
            parent[rx] = ry;
        } else if (rank[rx] > rank[ry]) {
            parent[ry] = rx;
        } else {
            parent[ry] = rx;
            rank[rx]++;
        }
    }
    bool same(int x, int y) {
        return find(x) == find(y);
    }
    bool equationsPossible(vector<string>& equations) {
        init(27);
        for (int i = 0; i < equations.size(); i++) {
            int x = equations[i][0] - 'a';
            int y = equations[i][3] - 'a';
            char eq = equations[i][1];
            if (eq == '=') {
                unionIt(x, y);
            }
        }
        for (int i = 0; i < equations.size(); i++) {
            int x = equations[i][0] - 'a';
            int y = equations[i][3] - 'a';
            char eq = equations[i][1];
            if (eq == '!') {
                if (same(x, y)) {
                    return false;
                }
            }
        }
        return true;
    }
};