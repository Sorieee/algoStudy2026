//
// Created by Administrator on 2026/12/23.
//
#include <bits/stdc++.h>
using namespace std;
class Solution {
public:
    vector<int> partitionLabels(string s) {
        int l[27], r[27];
        for (int i = 0; i < 27; i++) {
            l[i] = -1;
            r[i] = -1;
        }
        for (int i = 0; i < s.size(); i++) {
            int cur = s[i] - 'a';
            if (l[cur] != -1) {
                l[cur] = i;
            }
            r[cur] = i;
        }
        vector<int> ans;
        for (int i = 0; i < s.size();) {
            char cur = s[i] - 'a';
            int maxR = r[cur];
            int ll = i;
            int rr = i;
            while (rr <= maxR) {
                int next = s[rr] - 'a';
                maxR = max(maxR, r[next]);
                rr++;
            }
            ans.push_back(rr - ll);
            i = rr;
        }
        return ans;
    }
};

int main() {
    Solution s;
    s.partitionLabels("eccbbbbdec");
}