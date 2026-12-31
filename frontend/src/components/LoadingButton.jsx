export default function LoadingButton({loading,children,disabled,className='',...props}){
 return <button {...props} disabled={loading || disabled} aria-busy={loading} className={className+(loading?' opacity-60 cursor-not-allowed':'')}>{loading?'Processing…':children}</button>;
}
