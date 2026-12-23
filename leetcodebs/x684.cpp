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
        if (rank[rx] > rank[ry]) {
            parent[rx] = ry;
        } else if (rank[rx] < rank[ry]) {
            parent[ry] = rx;
        } else {
            parent[ry] = rx;
            rank[rx]++;
        }
    }
    bool same(int x, int y) {
        return find(x) == find(y);
    }
    vector<int> findRedundantConnection(vector<vector<int>>& edges) {
        int n = edges.size();
        init(n);
        for (int i = 0; i < n; i++) {
            int x = edges[i][0];
            int y = edges[i][1];
            if (same(x, y)) {
                return edges[i];
            }
            unionIt(x, y);
        }
        return {};
    }
};
int main() {
    Solution s;
    vector<vector<int>> edges = {{1,2},{1,3},{2,3}};
    s.findRedundantConnection(edges);
}