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
        if (x == parent[x]) return x;
        return parent[x] = find(parent[x]);
    }

    void unin(int x, int y) {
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

    int findCircleNum(vector<vector<int>>& isConnected) {
        init(isConnected.size());
        for (int i = 0; i < isConnected.size(); i++) {
            for (int j = 0; j < isConnected[i].size(); j++) {
                if (isConnected[i][j] == 1) {
                    unin(i, j);
                }
            }
        }
        set<int> allParent;
        for (int i = 0; i < isConnected.size(); i++) {
            allParent.insert(find(i));
        }
        return allParent.size();
    }
};