"""Run a single public DD-Net example. Point to a checkout at revision 11fc0ff4.
Build the pinned author's forward graph; do not run legacy GUI or training code.
Usage: python dd_example.py /path/to/DD_Net
"""
import ast, hashlib, json, sys
from pathlib import Path
import numpy as np
from scipy.io import loadmat
import tensorflow.compat.v1 as tf

def main(repo):
    tf.disable_v2_behavior()
    code = (repo / 'DD-Net.py').read_bytes()
    if hashlib.sha256(code).hexdigest() != '29be47bfa95a41847fb5be2eedb7ed4c2598ee414fa86f12320f441fa1e61610':
        raise ValueError('Unexpected upstream source; use the pinned revision.')
    tree = ast.parse(code)
    names = {'BN','weight_variable','bias_variable','conv2d','max_pool','max_pool_2x1','max_pool_2x2','build_unpool','DenseNet'}
    nodes = [n for n in tree.body if isinstance(n,ast.FunctionDef) and n.name in names]
    main_block = next(n for n in tree.body if isinstance(n,ast.If) and '__main__' in ast.unparse(n.test))
    for statement in main_block.body:
        nodes.append(statement)
        if isinstance(statement,ast.Assign) and ast.unparse(statement.targets[0])=='output_net2': break
    # Only the exact pinned forward-graph statements above, never arbitrary input files.
    graph = {'tf':tf}; exec(compile(ast.Module(body=nodes,type_ignores=[]),'pinned-DD-Net-forward','exec'),graph)
    sample = loadmat(repo/'FBP120_512_57_19_156.mat')['img_FBP120']
    x = sample.T.reshape(1,-1); saver=tf.train.Saver()
    with tf.Session(config=tf.ConfigProto(device_count={'GPU':0},intra_op_parallelism_threads=2,inter_op_parallelism_threads=2)) as session:
        saver.restore(session,str(repo/'net'/'DD_Net_30.ckpt'))
        y=session.run(graph['h_conv8'],feed_dict={graph['xs']:x})[0,:,:,0].T
    if y.shape!=sample.shape or not np.isfinite(y).all() or y.max()==y.min() or np.array_equal(y,sample):raise ValueError('Invalid or unchanged model output')
    print(json.dumps({'scope':'single example, no reference target','shape':list(y.shape),'dtype':str(y.dtype),'finite':bool(np.isfinite(y).all()),'output_mean':float(y.mean()),'output_std':float(y.std()),'input_mean':float(sample.mean())},indent=2))
if __name__=='__main__': main(Path(sys.argv[1]))
