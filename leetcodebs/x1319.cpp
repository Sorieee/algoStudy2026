//
// Created by Administrator on 2026/12/23.
//
#include <bits/stdc++.h>
using namespace std;
class Solution {
public:
    int parent[100005];
    int rank[100005];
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
        } else if (rank[ry] < rank[rx]) {
            parent[ry] = rx;
        } else {
            parent[ry] = rx;
            rank[rx]++;
        }
    }
    int same(int x, int y) {
        return find(x) == find(y);
    }
    int makeConnected(int n, vector<vector<int>>& connections) {
        if (connections.size() < (n - 1)) {
            return -1;
        }
        init(n);
        for (int i = 0; i < connections.size(); i++) {
            int x = connections[i][0], y = connections[i][1];
            unionIt(x, y);
        }
        set<int> blocks;
        for (int i = 0; i < n; i++) {
            int px = find(i);
            blocks.insert(px);
        }
        return blocks.size() - 1;
    }
};