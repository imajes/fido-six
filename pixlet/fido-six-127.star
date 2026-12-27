# Font data scope: masks, advances and font metric/spacing data.
#
# Copyright 2026 imajes, with Reserved Font Name "Fido Six"
#
# This Font Software is licensed under the SIL Open Font License, Version 1.1.
# This license is copied below, and is also available with a FAQ at:
# https://scripts.sil.org/OFL
#
#
# -----------------------------------------------------------
# SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007
# -----------------------------------------------------------
#
# PREAMBLE
# The goals of the Open Font License (OFL) are to stimulate worldwide
# development of collaborative font projects, to support the font creation
# efforts of academic and linguistic communities, and to provide a free and
# open framework in which fonts may be shared and improved in partnership
# with others.
#
# The OFL allows the licensed fonts to be used, studied, modified and
# redistributed freely as long as they are not sold by themselves. The
# fonts, including any derivative works, can be bundled, embedded,
# redistributed and/or sold with any software provided that any reserved
# names are not used by derivative works. The fonts and derivatives,
# however, cannot be released under any other type of license. The
# requirement for fonts to remain under this license does not apply
# to any document created using the fonts or their derivatives.
#
# DEFINITIONS
# "Font Software" refers to the set of files released by the Copyright
# Holder(s) under this license and clearly marked as such. This may
# include source files, build scripts and documentation.
#
# "Reserved Font Name" refers to any names specified as such after the
# copyright statement(s).
#
# "Original Version" refers to the collection of Font Software components as
# distributed by the Copyright Holder(s).
#
# "Modified Version" refers to any derivative made by adding to, deleting,
# or substituting -- in part or in whole -- any of the components of the
# Original Version, by changing formats or by porting the Font Software to a
# new environment.
#
# "Author" refers to any designer, engineer, programmer, technical
# writer or other person who contributed to the Font Software.
#
# PERMISSION & CONDITIONS
# Permission is hereby granted, free of charge, to any person obtaining
# a copy of the Font Software, to use, study, copy, merge, embed, modify,
# redistribute, and sell modified and unmodified copies of the Font
# Software, subject to the following conditions:
#
# 1) Neither the Font Software nor any of its individual components,
# in Original or Modified Versions, may be sold by itself.
#
# 2) Original or Modified Versions of the Font Software may be bundled,
# redistributed and/or sold with any software, provided that each copy
# contains the above copyright notice and this license. These can be
# included either as stand-alone text files, human-readable headers or
# in the appropriate machine-readable metadata fields within text or
# binary files as long as those fields can be easily viewed by the user.
#
# 3) No Modified Version of the Font Software may use the Reserved Font
# Name(s) unless explicit written permission is granted by the corresponding
# Copyright Holder. This restriction only applies to the primary font name as
# presented to the users.
#
# 4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font
# Software shall not be used to promote, endorse or advertise any
# Modified Version, except to acknowledge the contribution(s) of the
# Copyright Holder(s) and the Author(s) or with their explicit written
# permission.
#
# 5) The Font Software, modified or unmodified, in part or in whole,
# must be distributed entirely under this license, and must not be
# distributed under any other license. The requirement for fonts to
# remain under this license does not apply to any document created
# using the Font Software.
#
# TERMINATION
# This license becomes null and void if any of the above conditions are
# not met.
#
# DISCLAIMER
# THE FONT SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
# EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF
# MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT
# OF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE
# COPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
# INCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL
# DAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
# FROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM
# OTHER DEALINGS IN THE FONT SOFTWARE.

# Code scope: Pixlet renderer and layout code.
#
# MIT License
#
# Copyright (c) 2026 imajes
#
# Permission is hereby granted, free of charge, to any person obtaining a copy
# of this software and associated documentation files (the "Software"), to deal
# in the Software without restriction, including without limitation the rights
# to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
# copies of the Software, and to permit persons to whom the Software is
# furnished to do so, subject to the following conditions:
#
# The above copyright notice and this permission notice shall be included in all
# copies or substantial portions of the Software.
#
# THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
# IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
# FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
# AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
# LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
# OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
# SOFTWARE.

"""Fido Six: a small editable stock-Pixlet example."""
load("render.star", "render")
load("schema.star", "schema")

# Edit the sentence here, or pass message and screen in the app config.
TEXT = "A quiet path winds through the green hills."

FACE = {" ":[2,0,[".",".",".",".",".","."]],"!":[2,0,["3","3","3",".","3","."]],"\"":[4,0,["3.3","3.3","...","...","...","..."]],"#":[6,0,[".3.3.","33333",".3.3.","33333",".3.3.","....."]],"$":[4,0,[".3.",".33","32.",".23","33.",".3."]],"%":[5,0,["3..2","..3.",".23.",".3..","2..3","...."]],"&":[5,0,[".3..","3.3.",".3..","3.33",".323","...."]],"'":[3,0,[".3",".3","3.","..","..",".."]],"(":[3,0,[".3","3.","3.","3.",".3",".."]],")":[3,0,["3.",".3",".3",".3","3.",".."]],"*":[4,0,["...","3.3",".3.","3.3","...","..."]],"+":[4,0,["...",".3.","333",".3.","...","..."]],",":[3,0,["..","..","..","..",".3","3."]],"-":[4,0,["...","...","333","...","...","..."]],".":[2,0,[".",".",".",".","3","."]],"/":[4,0,["..3","..3",".3.","3..","3..","..."]],"0":[4,0,[".33","3.3","3.3","3.3","33.","..."]],"1":[3,0,[".3","33",".3",".3","33",".."]],"2":[4,0,["33.","..3",".3.","3..","333","..."]],"3":[4,0,["332","..3",".3.","..3","332","..."]],"4":[4,0,["3..","3.3","323","..3","..3","..."]],"5":[4,0,["333","3..","332","..3","33.","..."]],"6":[4,0,[".33","3..","33.","3.3","33.","..."]],"7":[4,0,["333","..3",".3.",".3.","3..","..."]],"8":[4,0,["23.","3.3",".3.","3.3",".32","..."]],"9":[4,0,["23.","3.3",".33","..3",".3.","..."]],":":[2,0,[".","3",".","3",".","."]],";":[3,0,["..",".3","..",".3",".3","3."]],"<":[4,0,["..3",".3.","3..",".3.","..3","..."]],"=":[4,0,["...","333","...","333","...","..."]],">":[4,0,["3..",".3.","..3",".3.","3..","..."]],"?":[4,0,["33.","..3",".3.","...",".3.","..."]],"@":[6,0,[".333.","3..23","3.3.3","3.233",".33..","....."]],"A":[5,0,[".33.","3..3","3333","3..3","3..3","...."]],"B":[5,0,["33..","3.3.","332.","3..3","333.","...."]],"C":[4,0,[".33","3..","3..","3..",".33","..."]],"D":[5,0,["332.","3..3","3..3","3.3.","33..","...."]],"E":[4,0,["333","3..","332","3..","333","..."]],"F":[4,0,["333","3..","33.","3..","3..","..."]],"G":[5,0,[".333","3...","3.33","3..3",".332","...."]],"H":[4,0,["3.3","3.3","333","3.3","3.3","..."]],"I":[4,0,["333",".3.",".3.",".3.","333","..."]],"J":[4,0,[".23","..3","..3","3.3",".3.","..."]],"K":[5,0,["3..3","3.3.","33..","3.3.","3..3","...."]],"L":[4,0,["3..","3..","3..","3..","332","..."]],"M":[6,0,["3...3","32.23","3.3.3","3...3","3...3","....."]],"N":[5,0,["3..3","32.3","3.23","3..3","3..3","...."]],"O":[5,0,[".33.","3..3","3..3","3..3",".33.","...."]],"P":[5,0,["332.","3..3","3332","3...","3...","...."]],"Q":[5,0,[".33.","3..3","3..3","3.3.",".323","...3"]],"R":[5,0,["332.","3..3","333.","3.3.","3..3","...."]],"S":[5,0,[".333","3...",".33.","...3","333.","...."]],"T":[4,0,["333",".3.",".3.",".3.",".3.","..."]],"U":[5,0,["3..3","3..3","3..3","3..3",".33.","...."]],"V":[6,0,["3...3","3...3","2...2",".3.3.","..3..","....."]],"W":[6,0,["3...3","3...3","3.3.3","3.3.3",".3.3.","....."]],"X":[6,0,["3...3",".3.3.","..3..",".3.3.","3...3","....."]],"Y":[4,0,["3.3","3.3",".3.",".3.",".3.","..."]],"Z":[5,0,["3333","...3",".23.","3...","3333","...."]],"[":[3,0,["33","3.","3.","3.","33",".."]],"\\":[4,0,["3..","3..",".3.","..3","..3","..."]],"]":[3,0,["33",".3",".3",".3","33",".."]],"^":[4,0,[".3.","3.3","...","...","...","..."]],"_":[5,0,["....","....","....","....","....","3333"]],"`":[3,0,["3.","3.",".3","..","..",".."]],"a":[4,0,["...","33.",".33","3.3",".33","..."]],"b":[4,0,["2..","3..","332","3.3","32.","..."]],"c":[4,0,["...",".32","3..","3..",".32","..."]],"d":[4,0,["..2","..3","233","3.3",".23","..."]],"e":[4,0,["...",".32","3.3","33.",".33","..."]],"f":[4,0,["..3",".3.","332",".3.","13.","..."]],"g":[4,0,["...",".3.","3.3","333","..3",".23"]],"h":[4,0,["3..","3..","33.","3.3","3.3","..."]],"i":[2,0,["2",".","3","3","3","."]],"j":[4,0,["..3","...","..3","..3","..3","23."]],"k":[4,0,["3..","3.3","33.","32.","3.3","..."]],"l":[3,0,["..","3.","3.","3.","33",".."]],"m":[6,0,[".....","33.3.","3.3.3","3.3.3","3.3.3","....."]],"n":[4,0,["...","...","331","3.3","3.3","..."]],"o":[4,0,["...",".3.","3.3","3.3",".3.","..."]],"p":[4,0,["...","33.","3.3","33.","3..","3.."]],"q":[5,0,["....",".33.","3.3.",".33.","..3.","..23"]],"r":[4,0,["...","...","3.2","33.","3..","..."]],"s":[4,0,["...",".33","32.",".23","33.","..."]],"t":[3,0,["..","3.","33","3.",".3",".."]],"u":[5,0,["....","....","3.3.","3.3.",".333","...."]],"v":[4,0,["...","...","3.3","3.3",".3.","..."]],"w":[5,0,["....","3..3","3..3","3223",".33.","...."]],"x":[5,0,["....","3..3",".32.",".23.","3..3","...."]],"y":[4,0,["...","3.3","3.3",".33","..3","32."]],"z":[4,0,["...","333","..3","32.","333","..."]],"{":[4,0,[".33",".3.","3..",".3.",".33","..."]],"|":[2,0,["3","3","3","3","3","3"]],"}":[4,0,["33.",".3.","..3",".3.","33.","..."]],"~":[5,0,["....","....",".3.3","3.3.","....","...."]]}

CONTEXT_FORMS = {"r":[4,0,["...","...","3.3","33.","3..","..."]],"rb":[4,0,["...","...","3.2","33.","3..","..."]],"rh":[4,0,["...","...","3.2","33.","3..","..."]],"rk":[4,0,["...","...","3.2","33.","3..","..."]],"rl":[4,0,["...","...","3.2","33.","3..","..."]],"rm":[4,0,["...","...","3.2","33.","3..","..."]],"rp":[4,0,["...","...","3.2","33.","3..","..."]],"rt":[4,0,["...","...","3.2","33.","3..","..."]],"ru":[4,0,["...","...","3.2","33.","3..","..."]],"rw":[4,0,["...","...","3.2","33.","3..","..."]]}

ELIGIBLE = {"BT":-1,"BY":-1,"Bj":-1,"Cq":-1,"Dj":-1,"FJ":-1,"Fc":-1,"Fd":-1,"Fe":-1,"Ff":-1,"Fg":-1,"Fj":-1,"Fn":-1,"Fo":-1,"Fq":-1,"Fr":-1,"Fs":-1,"Fu":-1,"Fv":-1,"Iq":-1,"Jj":-1,"Kq":-1,"LT":-1,"LV":-1,"LY":-1,"Lq":-1,"Oj":-1,"Pj":-1,"Sj":-1,"TJ":-1,"Tc":-1,"Td":-1,"Te":-1,"Tf":-1,"Tg":-1,"Tj":-1,"Tn":-1,"To":-1,"Tq":-1,"Tr":-1,"Ts":-1,"Tu":-1,"Tv":-1,"Uj":-1,"Vj":-1,"Wj":-1,"Xq":-1,"YJ":-1,"Yj":-1,"aT":-1,"bT":-1,"bj":-1,"fj":-1,"gT":-1,"hT":-1,"hY":-1,"lT":-1,"lV":-1,"lY":-1,"lq":-1,"mT":-1,"nT":-1,"oT":-1,"oj":-1,"pI":-1,"pT":-1,"pX":-1,"pj":-1,"qC":-1,"qG":-1,"qJ":-1,"qO":-1,"qQ":-1,"qT":-1,"qU":-1,"qV":-1,"qW":-1,"qY":-1,"qa":-1,"qc":-1,"qd":-1,"qe":-1,"qg":-1,"qo":-1,"qq":-1,"qt":-1,"qu":-1,"qv":-1,"qw":-1,"rI":-1,"rT":-1,"rX":-1,"rj":-1,"sj":-1,"tT":-1,"uT":-1,"uV":-1,"uY":-1,"uq":-1,"vT":-1,"vj":-1,"wj":-1}

ACTIVE_BEARINGS = {"!":[0,1],"\"":[0,1],"#":[0,1],"$":[0,1],"%":[0,1],"&":[0,1],"'":[0,1],"(":[0,1],")":[0,1],"*":[0,1],"+":[0,1],",":[0,1],"-":[0,1],".":[0,1],"/":[0,1],"0":[0,1],"1":[0,1],"2":[0,1],"3":[0,1],"4":[0,1],"5":[0,1],"6":[0,1],"7":[0,1],"8":[0,1],"9":[0,1],":":[0,1],";":[0,1],"<":[0,1],"=":[0,1],">":[0,1],"?":[0,1],"@":[0,1],"A":[0,1],"B":[0,1],"C":[0,1],"D":[0,1],"E":[0,1],"F":[0,1],"G":[0,1],"H":[0,1],"I":[0,1],"J":[0,1],"K":[0,1],"L":[0,1],"M":[0,1],"N":[0,1],"O":[0,1],"P":[0,1],"Q":[0,1],"R":[0,1],"S":[0,1],"T":[0,1],"U":[0,1],"V":[0,1],"W":[0,1],"X":[0,1],"Y":[0,1],"Z":[0,1],"[":[0,1],"\\":[0,1],"]":[0,1],"^":[0,1],"_":[0,1],"`":[0,1],"a":[0,1],"b":[0,1],"c":[0,1],"d":[0,1],"e":[0,1],"f":[0,1],"g":[0,1],"h":[0,1],"i":[0,1],"j":[0,1],"k":[0,1],"l":[0,1],"m":[0,1],"n":[0,1],"o":[0,1],"p":[0,1],"q":[0,1],"r":[0,1],"s":[0,1],"t":[0,1],"u":[0,1],"v":[0,1],"w":[0,1],"x":[0,1],"y":[0,1],"z":[0,1],"{":[0,1],"|":[0,1],"}":[0,1],"~":[0,1]}

ACTIVE_OPENINGS = {"0":"jJT","1":"jT","2":"acdefgjoqsuvIJTXY","3":"jqJT","4":"jT","5":"jqIJTX","6":"acdefgjoqsuvxyIJSTXY","7":"acdefgjnoqrsuvxzIJSTXZ","8":"jqJTY","9":"jIJTX","A":"jT","B":"acdefgjoqstuvwxyzCGIJOQSTUVWXYZ12345789","C":"acdefgjnoqrstuvwxyCGJOQSTVY149","D":"fjqsxIJSTXZ1237","E":"jqJT","F":"abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789","G":"jqT","H":"jT","I":"acdefgjnoqrstuvwxyCGJOQSTVY149","J":"jJT","K":"acdefgjnoqrstuvwxyCGJOQSTVY149","L":"abcdefghijklmnoqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789","M":"jT","N":"jT","O":"jIJTX37","P":"fjqsxIJSTXZ1237","Q":"jqJT","R":"acdefgjoqsuvIJTXY379","S":"acdefgjoqsuvxyIJSTXY1379","T":"abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789","U":"jJT","V":"fjqsIJTX37","W":"jJT","X":"acdefgjnoqrstuvwxyCGJOQSTVY149","Y":"acdefgjnoqrsuvxzIJSTXZ1237","Z":"cdefgjoqsuvJT","a":"jqITXY379","b":"jqxIJSTXY1379","c":"acdefgjoqsuvIJTXY379","d":"jT","e":"jqIJTX37","f":"cdefgjnoqrsuvxIJSTXZ1237","g":"jqTY9","h":"ajqxyIJSTVXY134789","i":"jqT","j":"jqT","k":"acdefgjoqsuvIJTXY379","l":"abcdefghijklmnoqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789","m":"jqITXY379","n":"jqITXY379","o":"jqxIJSTXY1379","p":"acdefgijnoqrsuvxyzIJSTVXYZ12345789","q":"abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789","r":"acdefgijnoqrsuvxyzIJSTVXYZ12345789","s":"jqxIJSTXY1379","t":"jqxIJSTVXY13479","u":"abcdefghijklmnoqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789","v":"jqxIJSTXY1379","w":"jIJTX37","x":"acdefgjoqsuvIJTXY379","y":"jT","z":"jqIJTX37"}

ADJUST = {"Fo":-1,"Fr":-1,"Te":-1,"To":-1,"Tr":-1,"qu":-1}

DESCENDERS = "gjpqy"

def ink_rows(item, face):
    # Reserve an extra row between a tail and the next ascender only if needed.
    text, shifts, gaps, _ = item
    pen = 0
    space = 0
    top = {}
    bottom = {}
    for i in range(len(text)):
        advance, left, rows = face[text[i]]
        pen += shifts.get(i, 0)
        if text[i] == " ":
            pen += gaps[space]
            space += 1
        else:
            for j in range(len(rows[0])):
                if rows[0][j] != ".":
                    top[pen+left+j] = True
                if rows[5][j] != ".":
                    bottom[pen+left+j] = True
            pen += advance
    return top, bottom

def phrase_cost(left, right):
    # A preference within equally short English settings. Keep a quantity
    # with its unit and avoid leaving an article at the end of a line.
    if left[-1] in ".?!":
        # Worth about half a line of unevenness. The page and line
        # budgets, short spaces and single-word endings still win first.
        return -1000
    if left[-1] in ",;":
        return -200
    if left[-1] in "0123456789" and right.lower().strip(".,?!") in (
            "min","sec","am","pm","mi","km","mph","ft","inches","cm","mm","oz",
            "degrees","minutes","hours","days","points","point","percent","people"):
        return 1000
    if left in ("a","an","the","my","your","our","their"):
        return 400
    if left in ("of","to"):
        return 200
    if left in ("in","on","for","at","by","from"):
        return 100
    return 0

def whole_panel(rows, face):
    # Keep four spacious lines unless a fifth eliminates a page. Count the
    # first and last occupied rows before spending the blank edge of a mask.
    n = len(rows)
    edges = [ink_rows(r, face) for r in rows]
    best = {n: ((0, 0, 0, 0, 0), [])}
    for a in range(n-1, -1, -1):
        for b in range(min(a+5,n), a, -1):
            size = b-a
            offsets = [0]
            for i in range(a+1, b):
                step = 7 if size < 5 or (edges[i-1][1] and edges[i][0]) else 6
                offsets.append(offsets[-1]+step)
            first = 0 if edges[a][0] else 1
            height = offsets[-1]+(6 if edges[b-1][1] else 5)-first
            if height > 32:
                continue
            top = (32-height)//2-first
            later, tail = best[b]
            split = 1 if b < n and rows[b-1][0][-1:] not in ".?!" else 0
            rank = (later[0]+1, later[1]+(1 if size==5 else 0),
                    later[2]+(1 if size==1 else 0), later[3]+split,
                    later[4]+(4-size)*(4-size))
            if a not in best or rank < best[a][0]:
                block = [(top+offsets[j], rows[a+j]) for j in range(size)]
                best[a] = (rank, [block]+tail)
    return best[0][1]

def word_space(left, right, side, openings):
    # Measure the total blank columns between the two ink boxes. After the
    # last letter's bearing a one-column space normally gives two dark dots.
    a, b = left[-1], right[0]
    fixed = side[a][1] + side[b][0]
    single = len(left)==1 or len(right)==1
    stem = left in ("I","i") or right in ("I","i")
    pause = a in ".,!?;:"
    open_pair = b in openings.get(a,"")
    numeric = a in "0123456789" and b in "0123456789"
    low = max(1, (3 if numeric else 2) - fixed)
    ideal = max(low, (2 if stem and not pause else 3) - fixed)
    high = max(ideal, (3 if single else 4) - fixed)
    # Shrink open joins first. Give extra columns to punctuation and dense
    # joins before spending any beside a one-letter word.
    priority = 4 if pause else 0 if stem else 1 if single else 2 if open_pair else 3
    return (low, ideal, high, priority)

def spread(rows, side, openings, width, final):
    # Align continuing lines, including the last row before a page turn.
    # Never stretch the last line of the paragraph.
    body = rows[:-1] if final else rows
    plans = []
    lower, upper = 0, width
    for y,row in body:
        s, _, gaps, advance = row
        words = s.split()
        expand, reduce = [], []
        for k in range(len(gaps)):
            low, _, high, priority = word_space(words[k], words[k+1], side, openings)
            for step in range(high-gaps[k]):
                expand.append((step, -priority, k))
            if gaps[k]>low:
                reduce.append((priority,k))
        reach = advance-side[s[-1]][1]
        lower = max(lower,reach-len(reduce))
        upper = min(upper,reach+len(expand))
        plans.append((y,row,reach,sorted(expand),sorted(reduce)))
    goal = upper if upper>=lower and (len(body)>1 or upper==width) else width
    out = []
    for y,row,reach,expand,reduce in plans:
        s, shifts, gaps, advance = row
        extra = goal-reach
        if extra>len(expand):
            extra = 0 if reach*5<4*width else len([p for p in expand if p[1]<=-2])
        given = list(gaps)
        for _,_,k in expand[:max(0,extra)]:
            given[k] += 1
        for _,k in reduce[:max(0,-extra)]:
            given[k] -= 1
        out.append((y,(s,shifts,given,advance+extra)))
    return out+rows[-1:] if final else out

def panel(grid, palette):
    out = []
    for row in grid:
        runs = []
        start = 0
        for end in range(1, 65):
            if end == 64 or row[start] != row[end]:
                runs.append(render.Box(width = end-start, height = 1, color = palette[row[start]]))
                start = end
        out.append(render.Row(children = runs))
    return render.Column(children = out)

def active_fit_row(words, slots, i, j, width):
    """Apply reviewed pairs first, then spend emergency safe shifts."""
    text = " ".join(words[i:j])
    limit = width + ACTIVE_BEARINGS[text[-1]][1]
    changes = {}
    spare = []
    advance = 0
    for k in range(len(text)):
        c = text[k]
        pair = text[k - 1:k + 1] if k else ""
        if c != " ":
            advance += FACE[c][0]
        if pair in ADJUST:
            delta = ADJUST[pair]
            if delta < 0 and pair not in ELIGIBLE:
                fail("unsafe optical pair " + pair)
            changes[k] = delta
            advance += delta
        elif pair in ELIGIBLE:
            spare.append(k)

    bounds = slots[i:j - 1]
    minimum = 0
    for item in bounds:
        minimum += item[0]
    need = max(0, advance + minimum - limit)
    if need > len(spare):
        return None
    for k in spare[:need]:
        changes[k] = -1
    advance -= need
    cost = 24 * need

    gaps = [item[1] for item in bounds]
    for gap in gaps:
        advance += gap
    reducible = sorted([(bounds[k][3], k) for k in range(len(bounds)) if bounds[k][0] < bounds[k][1]])
    for priority, k in reducible:
        if advance <= limit:
            break
        gaps[k] -= 1
        advance -= 1
        cost += 9 * priority
    if advance > limit:
        fail("line overflow")
    return (text, changes, gaps, advance), cost

def active_rows(text, width = 64):
    """The reviewed Python and Starlark fitters share this scoring model."""
    words = text.split()
    n = len(words)
    if not n:
        return None
    slots = [word_space(words[k], words[k + 1], ACTIVE_BEARINGS, ACTIVE_OPENINGS) for k in range(n - 1)]
    best = {n: ((0, 0), [])}
    for i in range(n - 1, -1, -1):
        for j in range(i + 1, n + 1):
            found = active_fit_row(words, slots, i, j, width)
            if not found:
                break
            if j not in best:
                continue
            row, cost = found
            previous, tail = best[j]
            last = words[j - 1].lower()
            reach = row[3] - ACTIVE_BEARINGS[words[j - 1][-1]][1]
            free = width - reach
            cost += free * free // (5 if j == n else 2 if last[-1] in ".?!" else 1)
            if i + 1 == j and n > 1:
                if j < n:
                    cost += 1500
                elif 5 * reach <= 2 * width:
                    cost += 5200
            if j < n:
                cost += max(-230, phrase_cost(last, words[j]))
                if last in ("i", "he", "she", "it", "we", "they", "and", "by", "or", "was", "had", "did"):
                    cost += 200
            if i == 0 and len(tail) == 2 and not tail[1][2]:
                middle_reach = tail[0][3] - ACTIVE_BEARINGS[tail[0][0][-1]][1]
                last_reach = tail[1][3] - ACTIVE_BEARINGS[tail[1][0][-1]][1]
                if 5 * last_reach > 2 * width:
                    taper = 2 * middle_reach - reach - last_reach
                    cost += taper * taper // 4
            rank = (previous[0] + 1, previous[1] + cost)
            if i not in best or rank < best[i][0]:
                best[i] = (rank, [row] + tail)
    if 0 not in best:
        return None
    return best[0][1]

def active_paragraph(text, width = 64):
    rows = active_rows(text, width)
    if not rows:
        return None
    pages = whole_panel(rows, FACE)
    return [spread(page, ACTIVE_BEARINGS, ACTIVE_OPENINGS, width, k == len(pages) - 1) for k, page in enumerate(pages)]

def has_bottom_ink(mask):
    for x in range(len(mask[5])):
        if mask[5][x] != ".":
            return True
    return False

def clear_points(grid, points):
    for x, y, _ in points:
        grid[y][x] = 0

def paint_points(grid, points, down):
    for x, y, level in points:
        grid[y + down][x] = level

def can_lower(grid, points):
    for x, y, _ in points:
        proposed = y + 1
        if proposed < 0 or proposed >= len(grid):
            return False
        for yy in range(max(0, proposed - 1), min(len(grid), proposed + 2)):
            for xx in range(max(0, x - 1), min(64, x + 2)):
                if grid[yy][xx]:
                    return False
    return True

def contextual_form(text, index):
    char = text[index]
    if index + 1 < len(text):
        pair = char + text[index + 1]
        if pair in CONTEXT_FORMS:
            return CONTEXT_FORMS[pair]
    if char in CONTEXT_FORMS:
        return CONTEXT_FORMS[char]
    return FACE[char]

def contextual_paint_originals(grid, page, letters):
    targets = []
    for top, row in page:
        text, shifts, gaps, expected = row
        pen = 0
        space = 0
        line = []
        for i in range(len(text)):
            char = text[i]
            pen += shifts.get(i, 0)
            if char == " ":
                pen += gaps[space]
                space += 1
                continue
            step, left, mask = contextual_form(text, i)
            points = []
            for dy in range(6):
                for dx in range(len(mask[dy])):
                    level = mask[dy][dx]
                    if level == ".":
                        continue
                    x = pen + left + dx
                    y = top + dy
                    if x < 0 or x >= 64 or y < 0 or y >= len(grid) or grid[y][x]:
                        fail("clipped or overlapping contextual glyph")
                    value = int(level)
                    grid[y][x] = value
                    points.append((x, y, value))
            if char in letters and has_bottom_ink(mask):
                line.append(points)
            pen += step
        if pen != expected:
            fail("context form changed the fitted advance")
        targets.append(line)
    return targets

def contextual_placement_grid(page, letters, height = 32):
    grid = [[0] * 64 for _ in range(height)]
    targets = contextual_paint_originals(grid, page, letters)
    for line in range(len(targets) - 1, -1, -1):
        for points in targets[line]:
            clear_points(grid, points)
            if can_lower(grid, points):
                paint_points(grid, points, 1)
            else:
                paint_points(grid, points, 0)
    return grid

def _word_char(char):
    return char == "_" or char.isalnum()

def _ends_thought(text):
    for title in ("Dr.", "Mr.", "Mrs.", "Ms.", "St.", "Prof."):
        if text.endswith(title) and (len(text) == len(title) or not _word_char(text[-len(title) - 1])):
            return False
    return text.rstrip("\"')")[-1:] in (".", "!", "?")

def _starts_word(text, word):
    return text.startswith(word) and (len(text) == len(word) or not _word_char(text[len(word)]))

def _time_or_place(text):
    if text.startswith("at ") and len(text) > 3:
        return text[3].isupper() or text[3].isdigit() or _starts_word(text[3:], "gate")
    if text.startswith("begins ") or text.startswith("starts "):
        text = text[7:]
    words = text.split(" ", 2)
    if len(words) != 3 or words[0] != "in" or not words[1].isdigit():
        return False
    return any([_starts_word(words[2], unit) for unit in ("min", "mins", "minute", "minutes", "hour", "hours")])

def _line_gaps(page, short):
    # On a short notice, let a complete sentence or a closing time stand apart.
    if len(page) == 4 or not short:
        return [1 if len(page) == 4 else 2] * (len(page) - 1)
    lines = [row[0] for _, row in page]
    stops = [_ends_thought(text) for text in lines[:-1]]
    gaps = [2] * len(stops)
    for i in range(len(stops)):
        if " " not in lines[i] or " " not in lines[i + 1]:
            continue
        if stops[i]:
            gaps[i] = 6
        elif not any(stops) and i == len(stops) - 1 and _time_or_place(lines[i + 1]):
            gaps[i] = 4
    return gaps

def _space_lines(page, grid, targets):
    # Measure real ink including dim dots and lowered tails. Keep existing gaps.
    spans = []
    for i in range(len(page)):
        top = page[i][0]
        end = page[i + 1][0] if i + 1 < len(page) else 32
        if top < 0 or end > 32 or top >= end:
            return None
        ink = [y for y in range(top, end) if any(grid[y])]
        if not ink:
            return None
        spans.append((ink[0], ink[-1]))
    outer = spans[0][0] + 31 - spans[-1][1]
    # If two sentence breaks would overflow, shorten both pauses equally.
    for limit in (6, 4):
        offsets = [0]
        for i in range(len(targets)):
            gap = spans[i + 1][0] - spans[i][1] - 1
            offsets.append(offsets[-1] + max(0, min(limit, targets[i]) - gap))
        if offsets[-1] <= outer:
            break
    needed = offsets[-1]
    shift = (outer - needed) // 2 - spans[0][0]
    if needed > outer or (not needed and not shift):
        return None
    return [(page[i][0] + shift + offsets[i], page[i][1]) for i in range(len(page))]

def spaced_panel_grid(pages, index):
    page = pages[index]
    grid = contextual_placement_grid(page, DESCENDERS)
    if len(page) < 2 or len(page) > 4:
        return grid
    targets = _line_gaps(page, len(pages) == 1)
    # Check once more if the new space lets a descender drop by one row.
    for _ in range(2):
        page = _space_lines(page, grid, targets)
        if not page:
            break
        grid = contextual_placement_grid(page, DESCENDERS)
    return grid

def fido_text(text, screen = 1):
    if not text.strip() or len(text) > 200 or any([text[i] not in FACE for i in range(len(text))]):
        fail("Use 1 to 200 printable ASCII characters.")
    pages = active_paragraph(text, 64)
    if not pages:
        fail("Text does not fit the 64-column layout.")
    number = int(screen)
    if number < 1 or number > len(pages):
        fail("Choose a screen from 1 to %d." % len(pages))
    grid = spaced_panel_grid(pages, number - 1)
    return panel(grid, ["#000000", "#555555", "#aaaaaa", "#ffffff"])

def get_schema():
    return schema.Schema(version = "1", fields = [
        schema.Text(id = "message", name = "Text", icon = "gear", default = TEXT,
                    desc = "Use 1 to 200 printable ASCII characters."),
        schema.Text(id = "screen", name = "Screen", icon = "gear", default = "1",
                    desc = "Start with 1. Choose 2 for the next screen of a long message."),
    ])

def main(config):
    return render.Root(child = fido_text(
        config.get("message", TEXT),
        config.get("screen", "1"),
    ))
